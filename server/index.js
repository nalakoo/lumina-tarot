import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './db.js';
import { findCardById, getDeckByScope, SECTORS } from './tarotDeck.js';
import {
  getDeliveryCapabilities,
  getMaskedDeliverySettings,
  getPublicConfig,
  saveDeliverySettings,
  sendEmailDispatch,
  sendKakaoDispatch,
  verifyEmailConnection,
} from './delivery.js';
import { getTunnelState, startPublicTunnel, stopPublicTunnel } from './tunnel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
// Express 4 does not catch rejected promises from async handlers; forward them to next(err) instead of crashing.
for (const method of ['get', 'post', 'put', 'delete']) {
  const original = app[method].bind(app);
  app[method] = (route, ...handlers) =>
    handlers.length === 0
      ? original(route)
      : original(route, ...handlers.map((h) => (typeof h === 'function' && h.length < 4
        ? (req, res, next) => Promise.resolve().then(() => h(req, res, next)).catch(next)
        : h)));
}
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
if (!ADMIN_PASSWORD) {
  // 코드에 기본 비밀번호를 두면 누구나 알 수 있으므로, 설정이 없으면 서버를 띄우지 않음
  console.error('[설정 필요] .env 파일에 ADMIN_PASSWORD=원하는비밀번호 를 넣은 뒤 다시 실행하세요.');
  process.exit(1);
}
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.createHash('sha256').update(ADMIN_PASSWORD).digest('hex');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// --- Helpers ---
function generateCode(prefix = 'ARC') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[crypto.randomInt(0, chars.length)];
  }
  return `${prefix}-${suffix}`;
}

function generateToken(bytes = 16) {
  return crypto.randomBytes(bytes).toString('hex');
}

function createAdminToken() {
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: '운영자 인증이 필요합니다.' });
  }
  next();
}

function isPasscodeExpired(row) {
  if (!row.expires_at) return false;
  return new Date(row.expires_at).getTime() < Date.now();
}

// --- Customer Endpoints ---

app.get('/api/public-config', (req, res) => {
  res.json(getPublicConfig());
});

// Verify one-time passcode and start/resume session
app.post('/api/passcode/verify', async (req, res) => {
  const rawCode = String(req.body?.code || '').trim().toUpperCase();
  const existingSessionToken = String(req.body?.sessionToken || '').trim();

  if (!rawCode) {
    return res.status(400).json({ error: '일회성 입장 코드를 입력해주세요.' });
  }

  const row = await db.prepare('SELECT * FROM passcodes WHERE UPPER(code) = ?').get(rawCode);
  if (!row) {
    return res.status(404).json({ error: '유효하지 않은 입장 코드입니다.' });
  }

  if (row.status === 'revoked') {
    return res.status(403).json({ error: '만료 또는 회수된 입장 코드입니다.' });
  }

  if (isPasscodeExpired(row)) {
    return res.status(403).json({ error: '유효기간이 만료된 입장 코드입니다.' });
  }

  if (row.status === 'used') {
    return res.status(403).json({ error: '이미 사용이 완료된 일회성 코드입니다.' });
  }

  let sessionToken = row.session_token;
  if (row.status === 'in_progress') {
    if (!existingSessionToken || existingSessionToken !== row.session_token) {
      return res.status(403).json({ error: '다른 기기 또는 세션에서 이미 진행 중인 코드입니다.' });
    }
  } else {
    sessionToken = generateToken(16);
    await db.prepare('UPDATE passcodes SET status = ?, session_token = ? WHERE id = ?').run('in_progress', sessionToken, row.id);
  }

  const deck = getDeckByScope(row.deck_scope).map((c) => ({
    id: c.id,
    number: c.number,
    arcana: c.arcana,
    suit: c.suit,
    nameKo: c.nameKo,
    nameEn: c.nameEn,
  }));

  res.json({
    sessionToken,
    passcode: {
      code: row.code,
      customerName: row.customer_name || '',
      allowedSector: row.allowed_sector || null,
      cardCount: row.card_count,
      allowReversed: Boolean(row.allow_reversed),
      deckScope: row.deck_scope,
    },
    deckCount: deck.length,
  });
});

// Server-assisted card draw or client-submitted card draw:
// Customer picks slot indices on the shuffled spread, or submits selected card IDs.
// We accept selected cards from the valid deck, lock the passcode as 'used', and store the reading.
app.post('/api/readings/submit', async (req, res) => {
  const {
    code,
    sessionToken,
    customerName,
    preferredChannel,
    customerEmail,
    customerPhone,
    sector,
    question,
    drawnCards,
  } = req.body || {};

  const normalizedCode = String(code || '').trim().toUpperCase();
  const row = await db.prepare('SELECT * FROM passcodes WHERE UPPER(code) = ?').get(normalizedCode);

  if (!row) {
    return res.status(404).json({ error: '입장 코드를 찾을 수 없습니다.' });
  }
  if (row.status === 'used') {
    return res.status(403).json({ error: '이미 리딩 제출이 완료된 코드입니다.' });
  }
  if (row.status !== 'in_progress' || row.session_token !== sessionToken) {
    return res.status(403).json({ error: '세션 인증에 실패했습니다. 처음부터 다시 시도해주세요.' });
  }
  if (!SECTORS[sector]) {
    return res.status(400).json({ error: '올바른 상담 섹터를 선택해주세요.' });
  }
  if (row.allowed_sector && row.allowed_sector !== sector) {
    return res.status(400).json({ error: '이 코드에 지정된 섹터만 선택할 수 있습니다.' });
  }

  const cleanName = String(customerName || '').trim() || row.customer_name || '익명 내담자';
  const rawChannel = preferredChannel === 'sms' ? 'kakao' : preferredChannel;
  const channel = ['kakao', 'email', 'both'].includes(rawChannel) ? rawChannel : 'kakao';
  const cleanEmail = String(customerEmail || '').trim();
  const cleanPhone = String(customerPhone || '').trim();

  if ((channel === 'email' || channel === 'both') && !cleanEmail) {
    return res.status(400).json({ error: '해석본을 받으실 이메일 주소를 입력해주세요.' });
  }
  if ((channel === 'kakao' || channel === 'both') && !cleanPhone) {
    return res.status(400).json({
      error: '해석본을 받으실 카카오톡 오픈프로필 닉네임 또는 연락처를 입력해주세요.',
    });
  }

  if (!Array.isArray(drawnCards) || drawnCards.length !== row.card_count) {
    return res.status(400).json({ error: `카드를 정확히 ${row.card_count}장 뽑아주세요.` });
  }

  const validDeckIds = new Set(getDeckByScope(row.deck_scope).map((c) => c.id));
  const seenIds = new Set();
  const validatedCards = [];

  for (const item of drawnCards) {
    const card = findCardById(item?.id);
    if (!card || !validDeckIds.has(card.id) || seenIds.has(card.id)) {
      return res.status(400).json({ error: '유효하지 않은 카드 조합입니다.' });
    }
    seenIds.add(card.id);
    validatedCards.push({
      id: card.id,
      number: card.number,
      arcana: card.arcana,
      suit: card.suit,
      nameKo: card.nameKo,
      nameEn: card.nameEn,
      isReversed: row.allow_reversed ? Boolean(item.isReversed) : false,
      positionLabel: String(item.positionLabel || '').slice(0, 40),
    });
  }

  const shareId = generateToken(8);
  const now = new Date().toISOString();

  try {
    const insertRes = await db.transaction(async (tx) => {
      await tx.prepare(`
        UPDATE passcodes
        SET status = 'used', used_at = ?
        WHERE id = ?
      `).run(now, row.id);

      return await tx.prepare(`
        INSERT INTO readings (
          share_id, passcode_id, passcode_code, customer_name,
          preferred_channel, customer_email, customer_phone,
          sector, question, drawn_cards_json, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      `).run(
        shareId,
        row.id,
        row.code,
        cleanName,
        channel,
        cleanEmail,
        cleanPhone,
        sector,
        String(question || '').trim().slice(0, 500),
        JSON.stringify(validatedCards),
        now
      );
    });

    // Return ONLY drawn cards & shareId (NO interpretation!)
    res.json({
      ok: true,
      readingId: insertRes.lastInsertRowid,
      shareId,
      sector,
      sectorLabel: SECTORS[sector].label,
      customerName: cleanName,
      preferredChannel: channel,
      drawnCards: validatedCards,
      createdAt: now,
    });
  } catch (err) {
    console.error('Reading submit error:', err);
    res.status(500).json({ error: '결과 저장 중 오류가 발생했습니다.' });
  }
});

// Card-only public share endpoint (NEVER returns interpretation or private contact info!)
app.get('/api/shared/:shareId', async (req, res) => {
  const shareId = String(req.params.shareId || '').trim();
  const reading = await db.prepare(`
    SELECT share_id, customer_name, sector, drawn_cards_json, created_at
    FROM readings
    WHERE share_id = ?
  `).get(shareId);

  if (!reading) {
    return res.status(404).json({ error: '공유된 카드 기록을 찾을 수 없습니다.' });
  }

  res.json({
    shareId: reading.share_id,
    customerName: reading.customer_name,
    sector: reading.sector,
    sectorLabel: SECTORS[reading.sector]?.label || reading.sector,
    drawnCards: JSON.parse(reading.drawn_cards_json),
    createdAt: reading.created_at,
  });
});

// --- Admin Endpoints ---

app.post('/api/admin/login', (req, res) => {
  const pw = String(req.body?.password || '');
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: '운영자 비밀번호가 일치하지 않습니다.' });
  }
  res.json({
    token: createAdminToken(),
    capabilities: getDeliveryCapabilities(),
    network: getTunnelState(PORT),
  });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({
    ok: true,
    capabilities: getDeliveryCapabilities(),
    network: getTunnelState(PORT),
  });
});

app.post('/api/admin/tunnel', requireAdmin, async (req, res) => {
  const action = String(req.body?.action || 'restart');
  if (action === 'stop') {
    stopPublicTunnel();
    return res.json({ network: getTunnelState(PORT) });
  }
  const network = await startPublicTunnel(PORT);
  res.json({ network });
});

// Get & Save Delivery Settings (Kakao API & Email SMTP)
app.get('/api/admin/settings', requireAdmin, (req, res) => {
  res.json({
    settings: getMaskedDeliverySettings(),
    capabilities: getDeliveryCapabilities(),
  });
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const saved = await saveDeliverySettings(req.body || {});
    res.json({ ok: true, ...saved });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : '설정 저장 중 오류가 발생했습니다.' });
  }
});

app.post('/api/admin/settings/verify-email', requireAdmin, async (req, res) => {
  const result = await verifyEmailConnection();
  res.status(result.ok ? 200 : 400).json({
    ...result,
    capabilities: getDeliveryCapabilities(),
  });
});

app.post('/api/admin/settings/test-email', requireAdmin, async (req, res) => {
  const to = String(req.body?.to || '').trim();
  if (!to) {
    return res.status(400).json({ error: '테스트 메일을 받을 이메일 주소를 입력해주세요.' });
  }
  const result = await sendEmailDispatch({
    to,
    subject: '[루미나 타로] 이메일 SMTP 발송 연결 테스트',
    customerName: '운영자',
    sectorLabel: '연결 테스트',
    drawnCards: [],
    interpretation: '안녕하세요, 루미나 타로입니다.\n이 메일이 도착했다면 이메일(SMTP) 실발송 서버 연동이 정상적으로 완료된 것입니다.',
  });
  if (!result.ok) {
    return res.status(result.status === 'unconfigured' ? 400 : 502).json({
      error: result.errorMessage || '테스트 메일 발송 실패',
      result,
    });
  }
  res.json({ ok: true, result });
});

app.post('/api/admin/settings/test-kakao', requireAdmin, async (req, res) => {
  const to = String(req.body?.to || '').trim();
  const message = String(
    req.body?.message || '[루미나 타로] 카카오톡 API 실발송 연결 테스트 메시지입니다.'
  ).trim();
  if (!to) {
    return res.status(400).json({ error: '테스트 메시지를 받을 휴대폰 번호를 입력해주세요.' });
  }
  const result = await sendKakaoDispatch({
    to,
    customerName: '운영자',
    sectorLabel: '연결 테스트',
    interpretation: message,
    subject: '[루미나 타로] 카카오톡 연결 테스트',
  });
  if (!result.ok) {
    return res.status(result.status === 'unconfigured' ? 400 : 502).json({
      error: result.errorMessage || '카카오톡 테스트 발송 실패',
      result,
    });
  }
  res.json({ ok: true, result });
});

// List passcodes
app.get('/api/admin/passcodes', requireAdmin, async (req, res) => {
  const rows = await db.prepare(`
    SELECT p.*, r.id AS reading_id, r.status AS reading_status, r.share_id
    FROM passcodes p
    LEFT JOIN readings r ON r.passcode_id = p.id
    ORDER BY p.id DESC
    LIMIT 200
  `).all();
  res.json({ passcodes: rows });
});

// Create a new one-time passcode
app.post('/api/admin/passcodes', requireAdmin, async (req, res) => {
  const {
    customCode,
    customerName = '',
    allowedSector = null,
    cardCount = 5,
    allowReversed = true,
    deckScope = 'major',
    expiresHours = null,
  } = req.body || {};

  let code = String(customCode || '').trim().toUpperCase().replace(/[^A-Z0-9-_]/g, '');
  if (!code) {
    code = generateCode('ARC');
  }

  const count = [1, 3, 5].includes(Number(cardCount)) ? Number(cardCount) : 5;
  const scope = deckScope === 'full' ? 'full' : 'major';
  const sector = allowedSector && SECTORS[allowedSector] ? allowedSector : null;
  const expiresAt = expiresHours && Number(expiresHours) > 0
    ? new Date(Date.now() + Number(expiresHours) * 3600 * 1000).toISOString()
    : null;
  const now = new Date().toISOString();

  try {
    const result = await db.prepare(`
      INSERT INTO passcodes (
        code, customer_name, allowed_sector, card_count, allow_reversed, deck_scope, status, expires_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'unused', ?, ?)
    `).run(
      code,
      String(customerName || '').trim(),
      sector,
      count,
      allowReversed ? 1 : 0,
      scope,
      expiresAt,
      now
    );

    const created = await db.prepare('SELECT * FROM passcodes WHERE id = ?').get(result.lastInsertRowid);
    res.json({ passcode: created });
  } catch (err) {
    if (String(err?.message).includes('UNIQUE')) {
      return res.status(409).json({ error: '이미 존재하는 입장 코드입니다. 다른 코드를 입력해주세요.' });
    }
    res.status(500).json({ error: '코드 생성 중 오류가 발생했습니다.' });
  }
});

// Revoke / reset / delete passcode
app.post('/api/admin/passcodes/:id/revoke', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const row = await db.prepare('SELECT * FROM passcodes WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: '코드를 찾을 수 없습니다.' });
  if (row.status === 'used') return res.status(400).json({ error: '이미 사용 완료된 코드는 회수할 수 없습니다.' });

  await db.prepare("UPDATE passcodes SET status = 'revoked' WHERE id = ?").run(id);
  res.json({ ok: true });
});

// List readings for admin
app.get('/api/admin/readings', requireAdmin, async (req, res) => {
  const rows = await db.prepare(`
    SELECT * FROM readings ORDER BY id DESC LIMIT 200
  `).all();

  const readings = await Promise.all(rows.map(async (r) => {
    const drawnCards = JSON.parse(r.drawn_cards_json).map((c) => {
      const full = findCardById(c.id);
      return {
        ...c,
        uprightKeywords: full?.uprightKeywords || '',
        reversedKeywords: full?.reversedKeywords || '',
      };
    });
    const logs = await db.prepare('SELECT * FROM dispatch_logs WHERE reading_id = ? ORDER BY id DESC').all(r.id);
    return {
      id: r.id,
      shareId: r.share_id,
      passcodeCode: r.passcode_code,
      customerName: r.customer_name,
      preferredChannel: r.preferred_channel,
      customerEmail: r.customer_email,
      customerPhone: r.customer_phone,
      sector: r.sector,
      sectorLabel: SECTORS[r.sector]?.label || r.sector,
      question: r.question,
      drawnCards,
      interpretation: r.interpretation || '',
      status: r.status,
      createdAt: r.created_at,
      sentAt: r.sent_at,
      dispatchLogs: logs,
    };
  }));

  res.json({ readings });
});

// Save draft interpretation
app.put('/api/admin/readings/:id/interpretation', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const interpretation = String(req.body?.interpretation || '');
  const row = await db.prepare('SELECT * FROM readings WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: '리딩 기록을 찾을 수 없습니다.' });

  const nextStatus = row.status === 'sent' ? 'sent' : interpretation.trim() ? 'drafted' : 'pending';
  await db.prepare('UPDATE readings SET interpretation = ?, status = ? WHERE id = ?').run(interpretation, nextStatus, id);
  res.json({ ok: true, status: nextStatus });
});

// Send interpretation via KakaoTalk or Email
app.post('/api/admin/readings/:id/send', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { channel, recipient, subject, interpretation } = req.body || {};

  const row = await db.prepare('SELECT * FROM readings WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: '리딩 기록을 찾을 수 없습니다.' });

  const text = String(interpretation ?? row.interpretation ?? '').trim();
  if (!text) {
    return res.status(400).json({ error: '발송할 해석본 내용을 입력해주세요.' });
  }

  if (!['kakao', 'email'].includes(channel)) {
    return res.status(400).json({ error: '발송 채널은 kakao 또는 email만 지원합니다.' });
  }

  const target = String(
    recipient || (channel === 'email' ? row.customer_email : row.customer_phone) || ''
  ).trim();

  if (!target) {
    return res.status(400).json({
      error: `수신자 ${channel === 'email' ? '이메일' : '카카오톡 연락처'}가 없습니다.`,
    });
  }

  const drawnCards = JSON.parse(row.drawn_cards_json);
  const sectorLabel = SECTORS[row.sector]?.label || row.sector;
  const emailSubject = String(subject || `[루미나 타로] ${row.customer_name}님의 ${sectorLabel} 타로 해석본`).trim();
  const tunnel = getTunnelState(PORT);
  const baseOrigin = tunnel.publicUrl || `${req.protocol}://${req.get('host')}`;
  const shareUrl = `${baseOrigin}/shared/${row.share_id}`;

  // Persist interpretation first
  await db.prepare('UPDATE readings SET interpretation = ? WHERE id = ?').run(text, id);

  let result;
  if (channel === 'email') {
    result = await sendEmailDispatch({
      to: target,
      subject: emailSubject,
      customerName: row.customer_name,
      sectorLabel,
      drawnCards,
      interpretation: text,
    });
  } else {
    result = await sendKakaoDispatch({
      to: target,
      customerName: row.customer_name,
      sectorLabel,
      interpretation: text,
      readingId: id,
      shareUrl,
      subject: emailSubject,
    });
  }

  const now = new Date().toISOString();
  await db.prepare(`
    INSERT INTO dispatch_logs (
      reading_id, channel, recipient, subject, message, provider, status, error_message, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    channel,
    target,
    channel === 'email' ? emailSubject : '',
    text,
    result.provider,
    result.status,
    result.errorMessage || '',
    now
  );

  if (!result.ok) {
    return res.status(result.status === 'unconfigured' ? 400 : 502).json({
      error: result.errorMessage || '발송에 실패했습니다.',
      result,
    });
  }

  await db.prepare("UPDATE readings SET status = 'sent', sent_at = ? WHERE id = ?").run(now, id);

  res.json({
    ok: true,
    result,
    sentAt: now,
  });
});

function escapeMetaAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function buildOgMetaBlock(req) {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`).split(',')[0].trim();
  const proto = forwardedProto || (host.includes('trycloudflare.com') ? 'https' : req.protocol || 'http');
  const origin = `${proto}://${host}`;
  const pageUrl = `${origin}${req.originalUrl || '/'}`;
  const imageUrl = `${origin}/brand/og-cover.jpg`;

  let title = '루미나 타로 · LUMINA TAROT';
  let description = '신비로운 숲속 프라이빗 타로 리딩 · 일회성 코드로 입장해 나만의 타로 카드를 뽑아보세요.';

  try {
    const queryCode = String(req.query?.code || '').trim().toUpperCase();
    if (queryCode) {
      const codeRow = await db.prepare('SELECT customer_name, card_count, deck_scope FROM passcodes WHERE UPPER(code) = ?').get(queryCode);
      if (codeRow) {
        const who = codeRow.customer_name ? `${codeRow.customer_name}님을 위한 ` : '';
        const deckText = codeRow.deck_scope === 'full' ? '78장 풀 덱' : '메이저 22장';
        title = `${who}루미나 타로 초대장 · LUMINA TAROT`;
        description = `일회성 입장 코드 ${queryCode} · ${codeRow.card_count}장 (${deckText}) 프라이빗 타로 리딩을 지금 시작해보세요.`;
      } else {
        title = '루미나 타로 초대장 · LUMINA TAROT';
        description = `프라이빗 타로 입장 코드(${queryCode})로 나만의 타로 리딩을 시작해보세요.`;
      }
    } else if (req.path.startsWith('/shared/')) {
      const shareId = req.path.replace('/shared/', '').trim();
      const reading = await db.prepare('SELECT customer_name, sector, drawn_cards_json FROM readings WHERE share_id = ?').get(shareId);
      if (reading) {
        const sectorLabel = SECTORS[reading.sector]?.label || reading.sector;
        const count = JSON.parse(reading.drawn_cards_json || '[]').length;
        title = `${reading.customer_name}님의 ${sectorLabel} 타로 카드 · 루미나 타로`;
        description = `루미나 타로에서 직접 뽑은 ${count}장의 카드를 확인해보세요.`;
      }
    }
  } catch {
    // Fallback to default OG metadata
  }

  return [
    `<meta name="description" content="${escapeMetaAttr(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="루미나 타로 · LUMINA TAROT" />`,
    `<meta property="og:url" content="${escapeMetaAttr(pageUrl)}" />`,
    `<meta property="og:title" content="${escapeMetaAttr(title)}" />`,
    `<meta property="og:description" content="${escapeMetaAttr(description)}" />`,
    `<meta property="og:image" content="${escapeMetaAttr(imageUrl)}" />`,
    `<meta property="og:image:secure_url" content="${escapeMetaAttr(imageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="675" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeMetaAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeMetaAttr(description)}" />`,
    `<meta name="twitter:image" content="${escapeMetaAttr(imageUrl)}" />`,
  ].join('\n    ');
}

// Serve built frontend in production (with dynamic OG tags for KakaoTalk link preview)
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    const indexPath = path.join(distDir, 'index.html');
    try {
      let html = fs.readFileSync(indexPath, 'utf8');
      const ogBlock = await buildOgMetaBlock(req);
      html = html.replace(/<!-- OG_META_START -->[\s\S]*?<!-- OG_META_END -->/, ogBlock);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch {
      res.sendFile(indexPath);
    }
  });
}

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`Lumina Tarot server running on http://localhost:${PORT}`);
  if (process.env.ENABLE_PUBLIC_TUNNEL !== 'false') {
    await startPublicTunnel(PORT);
  }
});
