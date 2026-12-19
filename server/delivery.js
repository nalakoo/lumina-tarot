import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import db from './db.js';

const SETTING_KEYS = [
  'smtpHost',
  'smtpPort',
  'smtpSecure',
  'smtpUser',
  'smtpPass',
  'smtpFromName',
  'smtpFromEmail',
  'kakaoProvider',
  'kakaoOpenProfileUrl',
  'kakaoPfId',
  'kakaoTemplateId',
  'kakaoSenderPhone',
  'solapiApiKey',
  'solapiApiSecret',
  'aligoApiKey',
  'aligoUserId',
  'kakaoWebhookUrl',
  'kakaoWebhookToken',
];

const SECRET_KEYS = new Set([
  'smtpPass',
  'solapiApiSecret',
  'aligoApiKey',
  'kakaoWebhookToken',
]);

const ENV_DEFAULTS = {
  smtpHost: () => process.env.SMTP_HOST || '',
  smtpPort: () => process.env.SMTP_PORT || '587',
  smtpSecure: () => process.env.SMTP_SECURE || 'false',
  smtpUser: () => process.env.SMTP_USER || '',
  smtpPass: () => process.env.SMTP_PASS || '',
  smtpFromName: () => process.env.SMTP_FROM_NAME || '루미나 타로',
  smtpFromEmail: () => process.env.SMTP_FROM_EMAIL || '',
  kakaoProvider: () => (process.env.KAKAO_PROVIDER || 'manual').toLowerCase(),
  kakaoOpenProfileUrl: () => process.env.KAKAO_OPEN_PROFILE_URL || '',
  kakaoPfId: () => process.env.KAKAO_PFID || '',
  kakaoTemplateId: () => process.env.KAKAO_TEMPLATE_ID || '',
  kakaoSenderPhone: () => process.env.KAKAO_SENDER_PHONE || '',
  solapiApiKey: () => process.env.SOLAPI_API_KEY || '',
  solapiApiSecret: () => process.env.SOLAPI_API_SECRET || '',
  aligoApiKey: () => process.env.ALIGO_API_KEY || '',
  aligoUserId: () => process.env.ALIGO_USER_ID || '',
  kakaoWebhookUrl: () => process.env.KAKAO_WEBHOOK_URL || '',
  kakaoWebhookToken: () => process.env.KAKAO_WEBHOOK_TOKEN || '',
};

// Settings table is tiny and only this process writes it, so keep it in memory; saveDeliverySettings writes through.
const dbMap = new Map(
  (await db.prepare('SELECT key, value FROM delivery_settings').all()).map((r) => [r.key, r.value])
);

export function loadDeliveryConfig() {
  const cfg = {};
  for (const key of SETTING_KEYS) {
    if (dbMap.has(key)) {
      cfg[key] = dbMap.get(key) ?? '';
    } else {
      cfg[key] = ENV_DEFAULTS[key] ? String(ENV_DEFAULTS[key]() || '').trim() : '';
    }
  }
  if (!['manual', 'solapi', 'aligo', 'webhook'].includes(cfg.kakaoProvider)) {
    cfg.kakaoProvider = 'manual';
  }
  return cfg;
}

function maskSecret(val) {
  const s = String(val || '');
  if (!s) return '';
  if (s.length <= 4) return '••••';
  return `${s.slice(0, 2)}${'•'.repeat(Math.min(10, s.length - 4))}${s.slice(-2)}`;
}

export function getMaskedDeliverySettings() {
  const cfg = loadDeliveryConfig();
  return {
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort || '587',
    smtpSecure: cfg.smtpSecure === 'true',
    smtpUser: cfg.smtpUser,
    hasSmtpPass: Boolean(cfg.smtpPass),
    smtpPassMasked: maskSecret(cfg.smtpPass),
    smtpFromName: cfg.smtpFromName || '루미나 타로',
    smtpFromEmail: cfg.smtpFromEmail,
    kakaoProvider: cfg.kakaoProvider,
    kakaoOpenProfileUrl: cfg.kakaoOpenProfileUrl,
    kakaoPfId: cfg.kakaoPfId,
    kakaoTemplateId: cfg.kakaoTemplateId,
    kakaoSenderPhone: cfg.kakaoSenderPhone,
    solapiApiKey: cfg.solapiApiKey,
    hasSolapiApiSecret: Boolean(cfg.solapiApiSecret),
    solapiApiSecretMasked: maskSecret(cfg.solapiApiSecret),
    hasAligoApiKey: Boolean(cfg.aligoApiKey),
    aligoApiKeyMasked: maskSecret(cfg.aligoApiKey),
    aligoUserId: cfg.aligoUserId,
    kakaoWebhookUrl: cfg.kakaoWebhookUrl,
    hasKakaoWebhookToken: Boolean(cfg.kakaoWebhookToken),
    kakaoWebhookTokenMasked: maskSecret(cfg.kakaoWebhookToken),
  };
}

export async function saveDeliverySettings(input = {}) {
  const current = loadDeliveryConfig();
  const now = new Date().toISOString();
  const UPSERT_SQL = `
    INSERT INTO delivery_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `;
  const written = new Map();

  await db.transaction(async (tx) => {
    const upsert = {
      run: async (key, value, ts) => {
        await tx.prepare(UPSERT_SQL).run(key, value, ts);
        written.set(key, value);
      },
    };
    for (const key of SETTING_KEYS) {
      if (SECRET_KEYS.has(key)) {
        const clearFlag = input[`clear_${key}`] === true;
        if (clearFlag) {
          await upsert.run(key, '', now);
          continue;
        }
        if (typeof input[key] === 'string' && input[key].trim() && !input[key].includes('•')) {
          await upsert.run(key, input[key].trim(), now);
        } else if (!dbMap.has(key) && current[key]) {
          await upsert.run(key, current[key], now);
        }
        continue;
      }

      if (key === 'smtpSecure') {
        if (input.smtpSecure !== undefined) {
          const v = input.smtpSecure === true || input.smtpSecure === 'true' ? 'true' : 'false';
          await upsert.run(key, v, now);
        }
        continue;
      }

      if (input[key] !== undefined) {
        const val = String(input[key] ?? '').trim();
        await upsert.run(key, val, now);
      }
    }
  });
  for (const [key, value] of written) dbMap.set(key, value);

  return {
    settings: getMaskedDeliverySettings(),
    capabilities: getDeliveryCapabilities(),
  };
}

function isSmtpConfigured(cfg = loadDeliveryConfig()) {
  return Boolean(cfg.smtpHost && cfg.smtpUser && cfg.smtpPass);
}

function isKakaoApiConfigured(cfg = loadDeliveryConfig()) {
  if (cfg.kakaoProvider === 'solapi') {
    return Boolean(cfg.solapiApiKey && cfg.solapiApiSecret && cfg.kakaoPfId);
  }
  if (cfg.kakaoProvider === 'aligo') {
    return Boolean(cfg.aligoApiKey && cfg.aligoUserId && cfg.kakaoPfId && cfg.kakaoSenderPhone && cfg.kakaoTemplateId);
  }
  if (cfg.kakaoProvider === 'webhook') {
    return Boolean(cfg.kakaoWebhookUrl);
  }
  return false;
}

export function getPublicConfig() {
  const cfg = loadDeliveryConfig();
  return {
    brandName: cfg.smtpFromName || '루미나 타로',
    kakaoOpenProfileUrl: cfg.kakaoOpenProfileUrl || '',
    kakaoProvider: cfg.kakaoProvider,
  };
}

export function getDeliveryCapabilities() {
  const cfg = loadDeliveryConfig();
  return {
    emailConfigured: isSmtpConfigured(cfg),
    emailProvider: isSmtpConfigured(cfg) ? 'smtp' : 'unconfigured',
    kakaoConfigured: isKakaoApiConfigured(cfg),
    kakaoProvider: cfg.kakaoProvider,
    kakaoOpenProfileUrl: cfg.kakaoOpenProfileUrl || '',
    kakaoModeLabel:
      cfg.kakaoProvider === 'solapi'
        ? cfg.kakaoTemplateId
          ? '솔라피 알림톡'
          : '솔라피 친구톡'
        : cfg.kakaoProvider === 'aligo'
        ? '알리고 알림톡'
        : cfg.kakaoProvider === 'webhook'
        ? '카톡 웹훅 연동'
        : cfg.kakaoOpenProfileUrl
        ? '수동복사 · 오픈프로필 연결됨'
        : '수동복사 · 오픈프로필',
  };
}

function createSmtpTransporter(cfg) {
  const port = Number(cfg.smtpPort || 587);
  const secure = cfg.smtpSecure === 'true' || port === 465;
  return nodemailer.createTransport({
    host: cfg.smtpHost,
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    auth: {
      user: cfg.smtpUser,
      pass: cfg.smtpPass,
    },
  });
}

export async function verifyEmailConnection() {
  const cfg = loadDeliveryConfig();
  if (!isSmtpConfigured(cfg)) {
    return {
      ok: false,
      errorMessage: 'SMTP 호스트, 이메일 계정, 앱 비밀번호를 모두 입력한 뒤 저장해주세요.',
    };
  }
  try {
    const transporter = createSmtpTransporter(cfg);
    await transporter.verify();
    return { ok: true, errorMessage: '' };
  } catch (err) {
    return {
      ok: false,
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildEmailHtml({ customerName, sectorLabel, drawnCards, interpretation, fromName }) {
  const cardsHtml = (drawnCards || [])
    .map(
      (c, idx) => `
      <div style="background:#1a152e;border:1px solid #4c3b75;border-radius:10px;padding:12px 16px;margin-bottom:8px;">
        <div style="font-size:12px;color:#d4af37;margin-bottom:4px;">${idx + 1}. ${escapeHtml(c.positionLabel || '선택 카드')}</div>
        <div style="font-size:15px;font-weight:700;color:#f8f5ff;">
          ${escapeHtml(c.nameKo)}
          <span style="font-size:12px;font-weight:500;color:${c.isReversed ? '#f59e0b' : '#a78bfa'};margin-left:6px;">
            (${c.isReversed ? '역방향' : '정방향'})
          </span>
        </div>
      </div>`
    )
    .join('');

  return `
    <div style="background:#0d0a18;color:#f3effb;padding:32px 16px;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#141024;border:1px solid #3c2e63;border-radius:16px;overflow:hidden;">
        <div style="padding:28px 24px;background:linear-gradient(135deg,#1d1638,#2b1c4a);border-bottom:1px solid #3c2e63;text-align:center;">
          <div style="font-size:12px;letter-spacing:3px;color:#d4af37;text-transform:uppercase;">LUMINA TAROT</div>
          <h1 style="margin:8px 0 4px;font-size:22px;color:#fff;">${escapeHtml(customerName)}님의 ${escapeHtml(sectorLabel)} 타로 해석본</h1>
          <p style="margin:0;font-size:13px;color:#c4b5fd;">직접 뽑아주신 카드를 바탕으로 정성껏 작성한 리딩 결과입니다.</p>
        </div>
        <div style="padding:24px;">
          ${
            cardsHtml
              ? `<h2 style="font-size:14px;color:#d4af37;margin:0 0 12px;">뽑으신 카드</h2>${cardsHtml}`
              : ''
          }
          <h2 style="font-size:14px;color:#d4af37;margin:24px 0 12px;">타로 마스터의 해석</h2>
          <div style="background:#1a152e;border:1px solid #3c2e63;border-radius:12px;padding:18px;line-height:1.75;font-size:14px;color:#ede9fe;white-space:pre-wrap;">${escapeHtml(interpretation)}</div>
        </div>
        <div style="padding:16px 24px;border-top:1px solid #2b2149;text-align:center;font-size:12px;color:#9ca3af;">
          ${escapeHtml(fromName || '루미나 타로')} · 본 메일은 타로 리딩 해석 발송용입니다.
        </div>
      </div>
    </div>
  `;
}

export async function sendEmailDispatch({ to, subject, customerName, sectorLabel, drawnCards, interpretation }) {
  const cfg = loadDeliveryConfig();
  if (!isSmtpConfigured(cfg)) {
    return {
      ok: false,
      provider: 'smtp',
      status: 'unconfigured',
      errorMessage: '이메일 SMTP가 연동되지 않았습니다. 상단 [API 연동 설정] 탭에서 Gmail/네이버 SMTP를 먼저 저장해주세요.',
    };
  }

  try {
    const transporter = createSmtpTransporter(cfg);
    const fromName = cfg.smtpFromName || '루미나 타로';
    const fromEmail = cfg.smtpFromEmail || cfg.smtpUser;

    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      text: interpretation,
      html: buildEmailHtml({ customerName, sectorLabel, drawnCards, interpretation, fromName }),
    });

    return {
      ok: true,
      provider: 'smtp',
      status: 'sent',
      errorMessage: '',
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'smtp',
      status: 'failed',
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}

function normalizeKoreanPhone(phone) {
  return String(phone || '').replace(/[^0-9]/g, '');
}

function splitKakaoChunks(text, maxLen = 950) {
  const clean = String(text || '').trim();
  if (clean.length <= maxLen) return [clean];

  const blocks = clean.split(/\n{2,}/);
  const chunks = [];
  let buf = '';

  const pushBuf = () => {
    if (buf.trim()) {
      chunks.push(buf.trim());
      buf = '';
    }
  };

  for (const block of blocks) {
    const candidate = buf ? `${buf}\n\n${block}` : block;
    if (candidate.length <= maxLen) {
      buf = candidate;
      continue;
    }
    pushBuf();
    if (block.length <= maxLen) {
      buf = block;
      continue;
    }
    // Split oversized block line-by-line
    const lines = block.split('\n');
    for (const line of lines) {
      const next = buf ? `${buf}\n${line}` : line;
      if (next.length <= maxLen) {
        buf = next;
      } else {
        pushBuf();
        if (line.length <= maxLen) {
          buf = line;
        } else {
          for (let i = 0; i < line.length; i += maxLen) {
            chunks.push(line.slice(i, i + maxLen));
          }
        }
      }
    }
  }
  pushBuf();
  return chunks.length ? chunks : [clean.slice(0, maxLen)];
}

function createSolapiAuthHeader(apiKey, apiSecret) {
  const date = new Date().toISOString();
  const salt = crypto.randomBytes(16).toString('hex');
  const signature = crypto
    .createHmac('sha256', apiSecret)
    .update(date + salt)
    .digest('hex');
  return `HMAC-SHA256 apiKey=${apiKey}, date=${date}, salt=${salt}, signature=${signature}`;
}

export async function sendKakaoDispatch({ to, customerName, sectorLabel, interpretation, readingId, shareUrl, subject }) {
  const cfg = loadDeliveryConfig();
  const provider = cfg.kakaoProvider;

  if (provider === 'manual') {
    return {
      ok: true,
      provider: cfg.kakaoOpenProfileUrl ? 'kakao_openprofile' : 'kakao_manual',
      status: 'manual_copied',
      errorMessage: '',
    };
  }

  try {
    if (provider === 'webhook') {
      if (!cfg.kakaoWebhookUrl) {
        return {
          ok: false,
          provider: 'kakao_webhook',
          status: 'unconfigured',
          errorMessage: '카카오톡 웹훅 URL이 설정되지 않았습니다. [API 연동 설정] 탭에서 URL을 저장해주세요.',
        };
      }
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.kakaoWebhookToken) {
        headers.Authorization = cfg.kakaoWebhookToken.startsWith('Bearer ')
          ? cfg.kakaoWebhookToken
          : `Bearer ${cfg.kakaoWebhookToken}`;
      }
      const res = await fetch(cfg.kakaoWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: 'lumina_tarot_kakao',
          readingId: readingId || null,
          recipient: to,
          customerName: customerName || '',
          sectorLabel: sectorLabel || '',
          subject: subject || '',
          message: interpretation,
          shareUrl: shareUrl || '',
          sentAt: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        const bodyText = await res.text().catch(() => '');
        throw new Error(`웹훅 HTTP ${res.status}${bodyText ? `: ${bodyText.slice(0, 140)}` : ''}`);
      }
      return {
        ok: true,
        provider: 'kakao_webhook',
        status: 'sent',
        errorMessage: '',
      };
    }

    const cleanPhone = normalizeKoreanPhone(to);
    if (!/^01\d{8,9}$|^0\d{8,10}$/.test(cleanPhone)) {
      return {
        ok: false,
        provider,
        status: 'failed',
        errorMessage: '카카오톡 API(솔라피/알리고) 실발송에는 수신자 휴대폰 번호(예: 010-1234-5678)가 필요합니다.',
      };
    }

    if (provider === 'solapi') {
      if (!cfg.solapiApiKey || !cfg.solapiApiSecret || !cfg.kakaoPfId) {
        return {
          ok: false,
          provider: 'solapi_kakao',
          status: 'unconfigured',
          errorMessage: 'Solapi API Key / Secret / 카카오 PFID를 [API 연동 설정] 탭에 입력해주세요.',
        };
      }

      const chunks = cfg.kakaoTemplateId
        ? [String(interpretation || '').trim()]
        : splitKakaoChunks(interpretation, 950);

      for (let i = 0; i < chunks.length; i++) {
        const msgText =
          chunks.length > 1 ? `(${i + 1}/${chunks.length})\n${chunks[i]}` : chunks[i];
        const messagePayload = {
          to: cleanPhone,
          text: msgText,
          kakaoOptions: {
            pfId: cfg.kakaoPfId,
            ...(cfg.kakaoTemplateId ? { templateId: cfg.kakaoTemplateId } : {}),
            disableSms: true,
          },
        };
        if (cfg.kakaoSenderPhone) {
          messagePayload.from = normalizeKoreanPhone(cfg.kakaoSenderPhone);
        }

        const res = await fetch('https://api.solapi.com/messages/v4/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: createSolapiAuthHeader(cfg.solapiApiKey, cfg.solapiApiSecret),
          },
          body: JSON.stringify({ message: messagePayload }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.errorMessage || data.message || `Solapi HTTP ${res.status}`);
        }
      }

      return {
        ok: true,
        provider: cfg.kakaoTemplateId ? 'solapi_alimtalk' : 'solapi_friendtalk',
        status: 'sent',
        errorMessage: '',
      };
    }

    if (provider === 'aligo') {
      if (!cfg.aligoApiKey || !cfg.aligoUserId || !cfg.kakaoPfId || !cfg.kakaoSenderPhone || !cfg.kakaoTemplateId) {
        return {
          ok: false,
          provider: 'aligo_alimtalk',
          status: 'unconfigured',
          errorMessage: 'Aligo API Key / User ID / SenderKey / 발신번호 / 템플릿코드를 모두 입력해주세요.',
        };
      }

      const form = new URLSearchParams({
        apikey: cfg.aligoApiKey,
        userid: cfg.aligoUserId,
        senderkey: cfg.kakaoPfId,
        tpl_code: cfg.kakaoTemplateId,
        sender: normalizeKoreanPhone(cfg.kakaoSenderPhone),
        receiver_1: cleanPhone,
        subject_1: subject || `[루미나 타로] ${customerName || '내담자'}님 타로 해석본`,
        message_1: String(interpretation || '').trim(),
      });

      const res = await fetch('https://kakaoapi.aligo.in/akv10/alimtalk/send/', {
        method: 'POST',
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (Number(data.code) !== 0) {
        throw new Error(data.message || `Aligo error ${data.code ?? res.status}`);
      }

      return {
        ok: true,
        provider: 'aligo_alimtalk',
        status: 'sent',
        errorMessage: '',
      };
    }

    return {
      ok: false,
      provider,
      status: 'failed',
      errorMessage: `지원되지 않는 카카오톡 발송 방식입니다: ${provider}`,
    };
  } catch (err) {
    return {
      ok: false,
      provider,
      status: 'failed',
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}
