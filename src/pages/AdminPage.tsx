import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Globe,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Send,
  Settings,
  Smartphone,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { DrawnCard } from '../data/tarotDeck';
import { SECTORS } from '../data/sectors';
import {
  ADVICE_SNIPPETS,
  generateComprehensiveSummary,
  generateRichInterpretation,
  getSensitiveQuestionLabel,
  ReadingLength,
  ReadingTone,
} from '../data/tarotInterpretations';
import { TarotCardView } from '../components/TarotCardView';

interface DispatchLog {
  id: number;
  channel: string;
  recipient: string;
  subject: string;
  message: string;
  provider: string;
  status: string;
  error_message: string;
  created_at: string;
}

interface AdminReading {
  id: number;
  shareId: string;
  passcodeCode: string;
  customerName: string;
  preferredChannel: 'kakao' | 'email' | 'both' | string;
  customerEmail: string;
  customerPhone: string;
  sector: string;
  sectorLabel: string;
  question: string;
  drawnCards: DrawnCard[];
  interpretation: string;
  status: 'pending' | 'drafted' | 'sent';
  createdAt: string;
  sentAt: string | null;
  dispatchLogs: DispatchLog[];
}

interface PasscodeRow {
  id: number;
  code: string;
  customer_name: string;
  allowed_sector: string | null;
  card_count: number;
  allow_reversed: number;
  deck_scope: string;
  status: 'unused' | 'in_progress' | 'used' | 'revoked';
  expires_at: string | null;
  created_at: string;
  used_at: string | null;
  reading_id: number | null;
  reading_status: string | null;
  share_id: string | null;
}

interface Capabilities {
  emailConfigured: boolean;
  emailProvider: string;
  kakaoConfigured: boolean;
  kakaoProvider: string;
  kakaoOpenProfileUrl?: string;
  kakaoModeLabel: string;
}

interface DeliverySettingsForm {
  smtpHost: string;
  smtpPort: string;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  hasSmtpPass: boolean;
  smtpPassMasked: string;
  smtpFromName: string;
  smtpFromEmail: string;
  kakaoProvider: 'manual' | 'solapi' | 'aligo' | 'webhook';
  kakaoOpenProfileUrl: string;
  kakaoPfId: string;
  kakaoTemplateId: string;
  kakaoSenderPhone: string;
  solapiApiKey: string;
  solapiApiSecret: string;
  hasSolapiApiSecret: boolean;
  solapiApiSecretMasked: string;
  aligoApiKey: string;
  hasAligoApiKey: boolean;
  aligoApiKeyMasked: string;
  aligoUserId: string;
  kakaoWebhookUrl: string;
  kakaoWebhookToken: string;
  hasKakaoWebhookToken: boolean;
  kakaoWebhookTokenMasked: string;
}

interface NetworkState {
  publicUrl: string;
  tunnelStatus: 'stopped' | 'starting' | 'ready' | 'error';
  tunnelError: string;
  lanUrls: string[];
}

const STATUS_META: Record<string, { label: string; bg: string; color: string; border: string }> = {
  pending: { label: '해석 대기', bg: 'rgba(251, 191, 36, 0.14)', color: '#fde68a', border: 'rgba(251, 191, 36, 0.45)' },
  drafted: { label: '초안 작성', bg: 'rgba(96, 165, 250, 0.14)', color: '#bfdbfe', border: 'rgba(96, 165, 250, 0.45)' },
  sent: { label: '발송 완료', bg: 'rgba(52, 211, 153, 0.14)', color: '#6ee7b7', border: 'rgba(52, 211, 153, 0.45)' },
  unused: { label: '미사용', bg: 'rgba(167, 139, 250, 0.14)', color: '#ddd6fe', border: 'rgba(167, 139, 250, 0.4)' },
  in_progress: { label: '진행 중', bg: 'rgba(251, 191, 36, 0.14)', color: '#fde68a', border: 'rgba(251, 191, 36, 0.4)' },
  used: { label: '사용 완료', bg: 'rgba(52, 211, 153, 0.14)', color: '#6ee7b7', border: 'rgba(52, 211, 153, 0.4)' },
  revoked: { label: '회수됨', bg: 'rgba(248, 113, 113, 0.14)', color: '#fecaca', border: 'rgba(248, 113, 113, 0.4)' },
};

export const AdminPage: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem('arcana_admin_token') || '');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [network, setNetwork] = useState<NetworkState | null>(null);
  const [qrModal, setQrModal] = useState<{ title: string; subtitle: string; url: string } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const [activeTab, setActiveTab] = useState<'readings' | 'passcodes' | 'settings'>('readings');
  const [readings, setReadings] = useState<AdminReading[]>([]);
  const [passcodes, setPasscodes] = useState<PasscodeRow[]>([]);
  const [selectedReadingId, setSelectedReadingId] = useState<number | null>(null);
  const [readingFilter, setReadingFilter] = useState<'all' | 'pending' | 'sent'>('all');

  // Editor & Dispatch state
  const [draftText, setDraftText] = useState('');
  // 민감 고민 검수: pending(확인 전) → editing(수정 중) → approved(발송 가능)
  const [reviewState, setReviewState] = useState<'pending' | 'editing' | 'approved'>('pending');
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const [readingTone, setReadingTone] = useState<ReadingTone>('story_warm');
  const [readingLength, setReadingLength] = useState<ReadingLength>('kakao_lms');
  const [kakaoRecipient, setKakaoRecipient] = useState('');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Delivery Settings Form state
  const [settingsForm, setSettingsForm] = useState<DeliverySettingsForm>({
    smtpHost: '',
    smtpPort: '587',
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    hasSmtpPass: false,
    smtpPassMasked: '',
    smtpFromName: '루미나 타로',
    smtpFromEmail: '',
    kakaoProvider: 'manual',
    kakaoOpenProfileUrl: '',
    kakaoPfId: '',
    kakaoTemplateId: '',
    kakaoSenderPhone: '',
    solapiApiKey: '',
    solapiApiSecret: '',
    hasSolapiApiSecret: false,
    solapiApiSecretMasked: '',
    aligoApiKey: '',
    hasAligoApiKey: false,
    aligoApiKeyMasked: '',
    aligoUserId: '',
    kakaoWebhookUrl: '',
    kakaoWebhookToken: '',
    hasKakaoWebhookToken: false,
    kakaoWebhookTokenMasked: '',
  });
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testKakaoTo, setTestKakaoTo] = useState('');

  // Passcode creation state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomCode, setNewCustomCode] = useState('');
  const [newSector, setNewSector] = useState('');
  const [newCardCount, setNewCardCount] = useState<number>(5);
  const [newDeckScope, setNewDeckScope] = useState<'major' | 'full'>('major');
  const [newAllowReversed, setNewAllowReversed] = useState(true);
  const [newExpiresHours, setNewExpiresHours] = useState<string>('72');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [meRes, readingsRes, codesRes] = await Promise.all([
        fetch('/api/admin/me', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/readings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/passcodes', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (meRes.status === 401) {
        sessionStorage.removeItem('arcana_admin_token');
        setToken('');
        return;
      }

      const meJson = await meRes.json();
      const readingsJson = await readingsRes.json();
      const codesJson = await codesRes.json();

      setCapabilities(meJson.capabilities);
      setNetwork(meJson.network || null);
      setReadings(readingsJson.readings || []);
      setPasscodes(codesJson.passcodes || []);
    } catch {
      // keep silent during background poll
    }
  }, [token]);

  const loadSettings = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/settings', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return;
      const json = await res.json();
      if (json.capabilities) setCapabilities(json.capabilities);
      if (json.settings) {
        setSettingsForm((prev) => ({
          ...prev,
          ...json.settings,
          smtpPass: '',
          solapiApiSecret: '',
          aligoApiKey: '',
          kakaoWebhookToken: '',
        }));
      }
    } catch {
      // ignore transient poll errors
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    loadAll();
    loadSettings();
    const timer = setInterval(loadAll, 6000);
    return () => clearInterval(timer);
  }, [token, loadAll, loadSettings]);

  const selectedReading = useMemo(
    () => readings.find((r) => r.id === selectedReadingId) || readings[0] || null,
    [readings, selectedReadingId]
  );
  const sensitiveLabel = getSensitiveQuestionLabel(selectedReading?.question);

  // Sync editor fields when selected reading changes
  useEffect(() => {
    if (!selectedReading) return;
    setDraftText(selectedReading.interpretation || '');
    setReviewState('pending');
    setReadingLength(
      selectedReading.preferredChannel === 'kakao' || selectedReading.preferredChannel === 'sms'
        ? 'kakao_lms'
        : 'full_story'
    );
    setKakaoRecipient(selectedReading.customerPhone || '');
    setEmailRecipient(selectedReading.customerEmail || '');
    setEmailSubject(`[루미나 타로] ${selectedReading.customerName}님의 ${selectedReading.sectorLabel} 타로 해석본`);
    setFeedback(null);
  }, [selectedReading?.id]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || '로그인 실패');
        return;
      }
      sessionStorage.setItem('arcana_admin_token', json.token);
      setToken(json.token);
      setCapabilities(json.capabilities);
      setNetwork(json.network || null);
      setPasswordInput('');
    } catch {
      setAuthError('서버에 연결할 수 없습니다.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('arcana_admin_token');
    setToken('');
  };

  const handleCreatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/passcodes', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          customCode: newCustomCode.trim(),
          customerName: newCustomerName.trim(),
          allowedSector: newSector || null,
          cardCount: newCardCount,
          deckScope: newDeckScope,
          allowReversed: newAllowReversed,
          expiresHours: newExpiresHours ? Number(newExpiresHours) : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json.error || '코드 생성 실패' });
        return;
      }
      setNewCustomCode('');
      setNewCustomerName('');
      setFeedback({ type: 'ok', msg: `일회성 코드 ${json.passcode.code}가 발급되었습니다.` });
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleRevokePasscode = async (id: number) => {
    await fetch(`/api/admin/passcodes/${id}/revoke`, {
      method: 'POST',
      headers: authHeaders,
    });
    await loadAll();
  };

  const handleGenerateDraft = (
    overrideTone: ReadingTone = readingTone,
    overrideLength: ReadingLength = readingLength
  ) => {
    if (!selectedReading) return;
    const text = generateRichInterpretation({
      customerName: selectedReading.customerName,
      sector: selectedReading.sector,
      sectorLabel: selectedReading.sectorLabel,
      question: selectedReading.question,
      drawnCards: selectedReading.drawnCards,
      tone: overrideTone,
      length: overrideLength,
    });
    setDraftText(text);
    setReviewState('pending');
  };

  const handleAppendSnippet = (snippetText: string) => {
    setDraftText((prev) => (prev.trim() ? `${prev.trimEnd()}${snippetText}` : snippetText.trimStart()));
  };

  const handleAppendComprehensive = () => {
    if (!selectedReading) return;
    const totalText = generateComprehensiveSummary({
      customerName: selectedReading.customerName,
      sector: selectedReading.sector,
      sectorLabel: selectedReading.sectorLabel,
      question: selectedReading.question,
      drawnCards: selectedReading.drawnCards,
      tone: readingTone,
    });
    setDraftText((prev) => (prev.trim() ? `${prev.trimEnd()}${totalText}` : totalText.trimStart()));
  };

  const handleSaveDraft = async () => {
    if (!selectedReading) return;
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/readings/${selectedReading.id}/interpretation`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ interpretation: draftText }),
      });
      if (!res.ok) {
        const j = await res.json();
        setFeedback({ type: 'err', msg: j.error || '저장 실패' });
        return;
      }
      setFeedback({ type: 'ok', msg: '해석본 초안이 저장되었습니다.' });
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleDispatch = async (channel: 'kakao' | 'email', options?: { openProfile?: boolean }) => {
    if (!selectedReading) return;
    const recipient =
      channel === 'email' ? emailRecipient.trim() : kakaoRecipient.trim();
    if (!draftText.trim()) {
      setFeedback({ type: 'err', msg: '발송할 해석본 내용을 먼저 작성해주세요.' });
      return;
    }
    if (sensitiveLabel && reviewState !== 'approved') {
      setFeedback({ type: 'err', msg: `'${sensitiveLabel}' 고민이라 검수 승인 후에 발송할 수 있어요. 해석본 위의 검수 버튼을 눌러주세요.` });
      return;
    }
    if (!recipient) {
      setFeedback({
        type: 'err',
        msg:
          channel === 'email'
            ? '수신자 이메일 주소를 입력해주세요.'
            : '수신자 오픈프로필 닉네임 또는 연락처를 입력해주세요.',
      });
      return;
    }

    const isKakaoManual = channel === 'kakao' && (capabilities?.kakaoProvider || 'manual') === 'manual';
    if (isKakaoManual) {
      try {
        await navigator.clipboard.writeText(draftText);
      } catch {
        // clipboard may fail if unfocused; continue recording dispatch
      }
      if (options?.openProfile && capabilities?.kakaoOpenProfileUrl) {
        window.open(capabilities.kakaoOpenProfileUrl, '_blank', 'noopener,noreferrer');
      }
    }

    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/readings/${selectedReading.id}/send`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          channel,
          recipient,
          subject: emailSubject,
          interpretation: draftText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json.error || '발송 실패' });
        return;
      }
      const modeNote = isKakaoManual
        ? capabilities?.kakaoOpenProfileUrl
          ? ' 해석본이 복사되었으니 열린 카카오톡 오픈프로필 창에 붙여넣어 발송하세요.'
          : ' 해석본이 클립보드에 복사되었으니 카카오톡 오픈프로필에 붙여넣어 발송하세요.'
        : channel === 'kakao'
        ? ` (${capabilities?.kakaoModeLabel || '카카오 API'}로 실제 전송되었습니다.)`
        : ' (SMTP 서버를 통해 실제 이메일이 발송되었습니다.)';
      const chLabel = isKakaoManual
        ? '카카오톡 복사 및 발송 기록'
        : channel === 'kakao'
        ? '카카오톡 API 발송'
        : '이메일 발송';
      setFeedback({
        type: 'ok',
        msg: `${chLabel}이 완료되었습니다.${modeNote}`,
      });
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settingsForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json.error || '설정 저장 실패' });
        return;
      }
      if (json.capabilities) setCapabilities(json.capabilities);
      if (json.settings) {
        setSettingsForm((prev) => ({
          ...prev,
          ...json.settings,
          smtpPass: '',
          solapiApiSecret: '',
          aligoApiKey: '',
          kakaoWebhookToken: '',
        }));
      }
      setFeedback({ type: 'ok', msg: '카카오톡 · 이메일 API 연동 설정이 저장되었습니다.' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleVerifyEmail = async () => {
    setBusyAction(true);
    setFeedback(null);
    try {
      // Save current form first so user doesn't have to click save separately
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settingsForm),
      });
      const res = await fetch('/api/admin/settings/verify-email', {
        method: 'POST',
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.capabilities) setCapabilities(json.capabilities);
      if (!res.ok || !json.ok) {
        setFeedback({ type: 'err', msg: `SMTP 연결 확인 실패: ${json.errorMessage || '설정을 다시 확인해주세요.'}` });
        return;
      }
      await loadSettings();
      setFeedback({ type: 'ok', msg: 'SMTP 이메일 서버 로그인 및 연결 확인에 성공했습니다! 이제 실발송이 가능합니다.' });
    } finally {
      setBusyAction(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmailTo.trim()) {
      setFeedback({ type: 'err', msg: '테스트 메일을 받을 이메일 주소를 입력해주세요.' });
      return;
    }
    setBusyAction(true);
    setFeedback(null);
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settingsForm),
      });
      const res = await fetch('/api/admin/settings/test-email', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ to: testEmailTo.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json.error || '테스트 메일 발송 실패' });
        return;
      }
      await loadSettings();
      setFeedback({ type: 'ok', msg: `${testEmailTo.trim()} 주소로 테스트 메일을 실제로 발송했습니다. 받은편지함을 확인해주세요.` });
    } finally {
      setBusyAction(false);
    }
  };

  const handleTestKakao = async () => {
    if (!testKakaoTo.trim()) {
      setFeedback({ type: 'err', msg: '테스트 메시지를 받을 휴대폰 번호(예: 010-1234-5678)를 입력해주세요.' });
      return;
    }
    setBusyAction(true);
    setFeedback(null);
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settingsForm),
      });
      const res = await fetch('/api/admin/settings/test-kakao', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ to: testKakaoTo.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json.error || '카카오톡 테스트 발송 실패' });
        return;
      }
      await loadSettings();
      const isManual = json.result?.status === 'manual_copied';
      setFeedback({
        type: 'ok',
        msg: isManual
          ? '현재 수동 복사 모드입니다. 실발송 테스트를 하려면 솔라피/알리고/웹훅 중 하나를 선택하고 API 키를 입력해주세요.'
          : `${testKakaoTo.trim()} 번호로 카카오톡 API 테스트 발송을 완료했습니다!`,
      });
    } finally {
      setBusyAction(false);
    }
  };

  const mobileBaseUrl = useMemo(() => {
    if (network?.publicUrl) return network.publicUrl;
    if (typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      return window.location.origin;
    }
    return network?.lanUrls?.[0] || (typeof window !== 'undefined' ? window.location.origin : '');
  }, [network]);

  useEffect(() => {
    if (!qrModal?.url) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(qrModal.url, { width: 260, margin: 2, color: { dark: '#141024', light: '#fffbeb' } })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [qrModal?.url]);

  const handleRestartTunnel = async () => {
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/tunnel', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ action: 'restart' }),
      });
      const json = await res.json();
      if (json.network) setNetwork(json.network);
      if (json.network?.publicUrl) {
        setFeedback({ type: 'ok', msg: `모바일 공개 URL 연결됨: ${json.network.publicUrl}` });
      } else {
        setFeedback({ type: 'err', msg: json.network?.tunnelError || '공개 터널 연결에 실패했습니다.' });
      }
    } finally {
      setBusyAction(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const filteredReadings = useMemo(() => {
    if (readingFilter === 'pending') return readings.filter((r) => r.status !== 'sent');
    if (readingFilter === 'sent') return readings.filter((r) => r.status === 'sent');
    return readings;
  }, [readings, readingFilter]);

  const pendingCount = readings.filter((r) => r.status !== 'sent').length;

  // Login screen
  if (!token) {
    return (
      <div style={{ minHeight: '100vh', padding: '32px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="arcana-panel" style={{ width: '100%', maxWidth: 420, padding: '32px 26px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 12 }}>
            <button type="button" className="btn-ghost" onClick={onGoHome} style={{ fontSize: 12, padding: '6px 12px' }}>
              <ArrowLeft size={14} />
              내담자 화면
            </button>
          </div>
          <div style={{ color: '#f3dc93', fontSize: 28, marginBottom: 8 }}>✦</div>
          <h1 style={{ margin: '0 0 8px', fontSize: 22 }}>운영자 대시보드 로그인</h1>
          <p style={{ margin: '0 0 22px', fontSize: 13, color: '#b4a9d6', lineHeight: 1.55 }}>
            일회성 코드 발급 및 고객 카드 확인 · 해석본 카카오톡/이메일 발송을 위한 관리자 전용 공간입니다.
          </p>

          {authError && (
            <div style={{ marginBottom: 14, padding: 10, borderRadius: 10, background: 'rgba(248,113,113,0.14)', color: '#fecaca', fontSize: 13 }}>
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="password"
              className="arcana-input"
              placeholder="운영자 비밀번호 입력"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-gold" style={{ width: '100%' }}>
              로그인
            </button>
          </form>
          <div style={{ marginTop: 14, fontSize: 11, color: '#7f73a3' }}>
            초기 비밀번호는 <code>.env</code>의 <code>ADMIN_PASSWORD</code>에서 변경할 수 있습니다.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Admin Header */}
      <header
        style={{
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          borderBottom: '1px solid rgba(212, 175, 55, 0.16)',
          background: 'rgba(9, 7, 19, 0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button type="button" className="btn-ghost" onClick={onGoHome} style={{ padding: '7px 12px', fontSize: 12 }}>
            <ArrowLeft size={14} />
            내담자 화면
          </button>
          <img
            src="/brand/lumina-logo.jpg"
            alt="루미나 타로 로고"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1px solid rgba(212,175,55,0.6)',
            }}
          />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#f3dc93' }}>
              루미나 타로 · 운영자 콘솔
            </div>
            <div style={{ fontSize: 11, color: '#9c92bc' }}>
              카카오톡:{' '}
              <span style={{ color: capabilities?.kakaoConfigured || capabilities?.kakaoOpenProfileUrl ? '#6ee7b7' : '#fde68a' }}>
                {capabilities?.kakaoConfigured
                  ? `${capabilities.kakaoModeLabel} 연동됨`
                  : capabilities?.kakaoOpenProfileUrl
                  ? '수동복사 · 오픈프로필 연결됨'
                  : '수동복사 · 오픈프로필'}
              </span>{' '}
              · 이메일:{' '}
              <span style={{ color: capabilities?.emailConfigured ? '#6ee7b7' : '#fca5a5' }}>
                {capabilities?.emailConfigured ? 'SMTP 실발송 연동됨' : 'SMTP 미연동'}
              </span>
            </div>
          </div>
        </div>

        {/* 폰에서 탭 글자가 세로로 쪼개지지 않게: 글자는 한 줄, 버튼은 다음 줄로 넘김 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', whiteSpace: 'nowrap' }}>
          <button
            type="button"
            className={activeTab === 'readings' ? 'btn-gold' : 'btn-ghost'}
            onClick={() => setActiveTab('readings')}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            <Sparkles size={14} />
            접수된 리딩 ({readings.length})
            {pendingCount > 0 && (
              <span
                style={{
                  marginLeft: 4,
                  padding: '1px 7px',
                  borderRadius: 999,
                  background: activeTab === 'readings' ? '#160f24' : '#f59e0b',
                  color: activeTab === 'readings' ? '#f3dc93' : '#160f24',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                대기 {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className={activeTab === 'passcodes' ? 'btn-gold' : 'btn-ghost'}
            onClick={() => setActiveTab('passcodes')}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            <KeyRound size={14} />
            일회성 코드 발급 ({passcodes.length})
          </button>

          <button
            type="button"
            className={activeTab === 'settings' ? 'btn-gold' : 'btn-ghost'}
            onClick={() => {
              setActiveTab('settings');
              loadSettings();
            }}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            <Settings size={14} />
            API 연동 설정
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={() =>
              setQrModal({
                title: '모바일 접속 QR 코드',
                subtitle: '휴대폰 카메라로 스캔하면 LTE/5G에서도 바로 접속할 수 있습니다.',
                url: mobileBaseUrl,
              })
            }
            style={{ padding: '8px 12px', fontSize: 12.5, color: '#fde68a', borderColor: 'rgba(212,175,55,0.45)' }}
          >
            <Smartphone size={14} />
            모바일 QR
          </button>

          <button type="button" className="btn-ghost" onClick={loadAll} title="새로고침" style={{ padding: '8px 10px' }}>
            <RefreshCw size={14} />
          </button>
          <button type="button" className="btn-ghost" onClick={handleLogout} title="로그아웃" style={{ padding: '8px 10px' }}>
            <LogOut size={14} />
          </button>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 1320, width: '100%', margin: '0 auto', padding: '24px 18px 60px' }}>
        {feedback && (
          <div
            style={{
              marginBottom: 16,
              padding: '12px 16px',
              borderRadius: 12,
              background: feedback.type === 'ok' ? 'rgba(52, 211, 153, 0.14)' : 'rgba(248, 113, 113, 0.14)',
              border: `1px solid ${feedback.type === 'ok' ? 'rgba(52, 211, 153, 0.45)' : 'rgba(248, 113, 113, 0.45)'}`,
              color: feedback.type === 'ok' ? '#6ee7b7' : '#fecaca',
              fontSize: 13,
            }}
          >
            {feedback.msg}
          </div>
        )}

        {/* TAB 1: Readings & Dispatch */}
        {activeTab === 'readings' && (
          <div className="admin-split-grid">
            {/* Left List */}
            <aside className="arcana-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { id: 'all', label: '전체' },
                  { id: 'pending', label: `대기 (${pendingCount})` },
                  { id: 'sent', label: '발송완료' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setReadingFilter(f.id as 'all' | 'pending' | 'sent')}
                    style={{
                      flex: 1,
                      padding: '7px 8px',
                      borderRadius: 10,
                      border: `1px solid ${readingFilter === f.id ? '#d4af37' : 'rgba(255,255,255,0.08)'}`,
                      background: readingFilter === f.id ? 'rgba(212,175,55,0.16)' : 'transparent',
                      color: readingFilter === f.id ? '#f3dc93' : '#b4a9d6',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '70vh', overflowY: 'auto' }}>
                {filteredReadings.length === 0 ? (
                  <div style={{ padding: '28px 12px', textAlign: 'center', fontSize: 13, color: '#7f73a3' }}>
                    접수된 카드 리딩이 없습니다.
                  </div>
                ) : (
                  filteredReadings.map((r) => {
                    const st = STATUS_META[r.status] || STATUS_META.pending;
                    const active = selectedReading?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedReadingId(r.id)}
                        style={{
                          textAlign: 'left',
                          padding: '12px 14px',
                          borderRadius: 14,
                          border: `1px solid ${active ? '#d4af37' : 'rgba(255,255,255,0.08)'}`,
                          background: active ? 'rgba(212,175,55,0.12)' : 'rgba(255,255,255,0.02)',
                          color: '#f5f2ff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <strong style={{ fontSize: 14 }}>{r.customerName}</strong>
                          <span
                            style={{
                              fontSize: 11,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
                            }}
                          >
                            {st.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: '#d4af37', marginBottom: 4 }}>
                          {r.sectorLabel} · {r.drawnCards.length}장 · 코드 {r.passcodeCode}
                        </div>
                        <div style={{ fontSize: 11, color: '#9c92bc' }}>
                          {new Date(r.createdAt).toLocaleString('ko-KR')}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Detail & Dispatch */}
            <section className="arcana-panel" style={{ padding: 24 }}>
              {!selectedReading ? (
                <div style={{ padding: '48px 16px', textAlign: 'center', color: '#9c92bc', fontSize: 14 }}>
                  왼쪽 목록에서 리딩을 선택하거나, 먼저 <strong>일회성 코드 발급</strong> 탭에서 코드를 생성해보세요.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                  {/* Header summary */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 12,
                      paddingBottom: 16,
                      borderBottom: '1px solid rgba(212, 175, 55, 0.16)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, color: '#d4af37', marginBottom: 4 }}>
                        접수 #{selectedReading.id} · 코드 {selectedReading.passcodeCode} · {selectedReading.sectorLabel}
                      </div>
                      <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>
                        {selectedReading.customerName}님의 뽑은 카드 결과
                      </h2>
                      <div style={{ fontSize: 13, color: '#b4a9d6' }}>
                        희망 수신 채널:{' '}
                        <strong style={{ color: '#fff8e1' }}>
                          {selectedReading.preferredChannel === 'both'
                            ? '카카오톡 + 이메일'
                            : selectedReading.preferredChannel === 'email'
                            ? '이메일'
                            : '카카오톡'}
                        </strong>
                        {selectedReading.customerPhone && ` · 📱 ${selectedReading.customerPhone}`}
                        {selectedReading.customerEmail && ` · ✉️ ${selectedReading.customerEmail}`}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() =>
                        copyText(
                          `share_${selectedReading.id}`,
                          `${window.location.origin}/shared/${selectedReading.shareId}`
                        )
                      }
                    >
                      {copiedKey === `share_${selectedReading.id}` ? <Check size={14} /> : <Link2 size={14} />}
                      {copiedKey === `share_${selectedReading.id}` ? '공유 링크 복사됨' : '카드 전용 공유링크'}
                    </button>
                  </div>

                  {selectedReading.question && (
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: 12,
                        background: 'rgba(139, 92, 246, 0.1)',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        fontSize: 13,
                        color: '#ede9fe',
                      }}
                    >
                      <strong style={{ color: '#c4b5fd', display: 'block', marginBottom: 4 }}>내담자 질문:</strong>
                      {selectedReading.question}
                    </div>
                  )}

                  {/* Drawn Cards + Cheat Sheet */}
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#f3dc93', marginBottom: 12 }}>
                      뽑은 카드 & 운영자 참고 키워드
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {selectedReading.drawnCards.map((c, idx) => (
                        <div
                          key={c.id}
                          style={{
                            display: 'flex',
                            gap: 12,
                            padding: 12,
                            borderRadius: 14,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(212,175,55,0.2)',
                          }}
                        >
                          <TarotCardView card={c} isReversed={c.isReversed} flipped={true} size="sm" />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 11, color: '#d4af37', fontWeight: 600 }}>
                              {idx + 1}. {c.positionLabel}
                            </div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff8e1', margin: '3px 0 6px' }}>
                              {c.nameKo}
                            </div>
                            <div style={{ fontSize: 12, color: c.isReversed ? '#fbbf24' : '#a78bfa', fontWeight: 600, marginBottom: 6 }}>
                              {c.isReversed ? '역방향' : '정방향'}
                            </div>
                            <div style={{ fontSize: 12, color: '#b4a9d6', lineHeight: 1.5 }}>
                              {c.isReversed ? c.reversedKeywords : c.uprightKeywords}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interpretation Editor */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <label style={{ fontSize: 13, fontWeight: 700, color: '#f3dc93' }}>
                          해석본 작성
                        </label>
                        <span style={{ fontSize: 11, color: '#9c92bc' }}>
                          현재 {draftText.length.toLocaleString()}자
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <button
                          type="button"
                          className="btn-gold"
                          style={{ padding: '8px 14px', fontSize: 12 }}
                          onClick={() => handleGenerateDraft()}
                        >
                          <Wand2 size={14} />
                          스토리+총합해설 초안 생성
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '8px 12px', fontSize: 12, color: '#fde68a', borderColor: 'rgba(212,175,55,0.45)' }}
                          onClick={handleAppendComprehensive}
                        >
                          <Sparkles size={14} />
                          총합해설 추가
                        </button>
                        <button type="button" className="btn-ghost" onClick={handleSaveDraft} disabled={busyAction}>
                          <Save size={14} />
                          임시 저장
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => copyText(`interp_${selectedReading.id}`, draftText)}
                          disabled={!draftText.trim()}
                        >
                          {copiedKey === `interp_${selectedReading.id}` ? <Check size={14} /> : <Copy size={14} />}
                          복사
                        </button>
                      </div>
                    </div>

                    {/* Tone & Length Presets */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 10,
                        alignItems: 'center',
                        padding: '10px 12px',
                        marginBottom: 10,
                        borderRadius: 12,
                        background: 'rgba(255,255,255,0.025)',
                        border: '1px solid rgba(212,175,55,0.18)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, color: '#b4a9d6', fontWeight: 600 }}>어감:</span>
                        {[
                          { id: 'story_warm', label: '③ 다정·공감 스토리형' },
                          { id: 'analytic', label: '② 명쾌·현실 분석형' },
                          { id: 'master', label: '④ 신비·마스터 격조형' },
                        ].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              const next = t.id as ReadingTone;
                              setReadingTone(next);
                              handleGenerateDraft(next, readingLength);
                            }}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 8,
                              fontSize: 11.5,
                              fontWeight: readingTone === t.id ? 700 : 500,
                              border: `1px solid ${readingTone === t.id ? '#d4af37' : 'rgba(255,255,255,0.1)'}`,
                              background: readingTone === t.id ? 'rgba(212,175,55,0.18)' : 'transparent',
                              color: readingTone === t.id ? '#f3dc93' : '#b4a9d6',
                              cursor: 'pointer',
                            }}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, color: '#b4a9d6', fontWeight: 600 }}>분량:</span>
                        {[
                          { id: 'full_story', label: '심층 장문+총합해설' },
                          { id: 'kakao_lms', label: '카톡용+총합해설' },
                          { id: 'summary', label: '핵심 요약' },
                        ].map((len) => (
                          <button
                            key={len.id}
                            type="button"
                            onClick={() => {
                              const next = len.id as ReadingLength;
                              setReadingLength(next);
                              handleGenerateDraft(readingTone, next);
                            }}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 8,
                              fontSize: 11.5,
                              fontWeight: readingLength === len.id ? 700 : 500,
                              border: `1px solid ${readingLength === len.id ? '#d4af37' : 'rgba(255,255,255,0.1)'}`,
                              background: readingLength === len.id ? 'rgba(212,175,55,0.18)' : 'transparent',
                              color: readingLength === len.id ? '#f3dc93' : '#b4a9d6',
                              cursor: 'pointer',
                            }}
                          >
                            {len.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {sensitiveLabel && (
                      <div
                        style={{
                          marginBottom: 10,
                          padding: '12px 14px',
                          borderRadius: 10,
                          border: `1px solid ${reviewState === 'approved' ? 'rgba(74,222,128,0.45)' : 'rgba(251,191,36,0.5)'}`,
                          background: reviewState === 'approved' ? 'rgba(74,222,128,0.08)' : 'rgba(251,191,36,0.08)',
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 700, color: reviewState === 'approved' ? '#86efac' : '#fcd34d', marginBottom: 4 }}>
                          {reviewState === 'approved'
                            ? '검수 완료 · 발송할 수 있어요'
                            : reviewState === 'editing'
                            ? '수정 중 · 다 고치면 승인해주세요'
                            : `민감 고민(${sensitiveLabel}) · 발송 전 검수가 필요해요`}
                        </div>
                        <div style={{ fontSize: 12, color: '#cfc6ea', lineHeight: 1.6, marginBottom: 8 }}>
                          고객 고민: "{selectedReading.question}"
                          <br />
                          자동으로 들어간 답이 고객 상황에 맞는지 읽어보고, 그대로 보낼지 직접 고칠지 골라주세요.
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {reviewState !== 'approved' && (
                            <button type="button" className="btn-gold" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setReviewState('approved')}>
                              {reviewState === 'editing' ? '수정 완료 · 승인' : '그대로 승인'}
                            </button>
                          )}
                          {reviewState !== 'editing' && (
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ padding: '6px 12px', fontSize: 12 }}
                              onClick={() => {
                                setReviewState('editing');
                                draftRef.current?.focus();
                              }}
                            >
                              직접 수정하기
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <textarea
                      ref={draftRef}
                      className="arcana-input"
                      rows={13}
                      placeholder="여기에 고객에게 발송할 타로 해석본을 작성하거나, 위 '스토리텔링 초안 생성' 버튼을 눌러보세요..."
                      value={draftText}
                      onChange={(e) => {
                        setDraftText(e.target.value);
                        // 승인 뒤에 글을 고치면 다시 검수받게 한다.
                        if (sensitiveLabel && reviewState === 'approved') setReviewState('editing');
                      }}
                      style={{ lineHeight: 1.7 }}
                    />

                    {/* One-click Advice Snippets */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#9c92bc', marginRight: 4 }}>상용구 추가:</span>
                      {ADVICE_SNIPPETS.map((sn) => (
                        <button
                          key={sn.label}
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '4px 10px', fontSize: 11 }}
                          onClick={() => handleAppendSnippet(sn.text)}
                        >
                          {sn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dispatch Panel: KakaoTalk & Email */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
                      gap: 14,
                    }}
                  >
                    {/* KakaoTalk Box */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        background: 'rgba(250, 225, 0, 0.05)',
                        border: '1px solid rgba(250, 225, 0, 0.35)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#fde047' }}>
                          <MessageSquare size={15} />
                          카카오톡 발송 (수동복사 · 오픈프로필)
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('settings')}
                          style={{
                            fontSize: 11,
                            padding: '2px 8px',
                            borderRadius: 999,
                            border: `1px solid ${capabilities?.kakaoConfigured || capabilities?.kakaoOpenProfileUrl ? 'rgba(52,211,153,0.45)' : 'rgba(250,225,0,0.35)'}`,
                            background: capabilities?.kakaoConfigured || capabilities?.kakaoOpenProfileUrl ? 'rgba(52,211,153,0.14)' : 'rgba(250,225,0,0.08)',
                            color: capabilities?.kakaoConfigured || capabilities?.kakaoOpenProfileUrl ? '#6ee7b7' : '#fde047',
                            cursor: 'pointer',
                          }}
                        >
                          {capabilities?.kakaoConfigured
                            ? `${capabilities.kakaoModeLabel} 연동됨`
                            : capabilities?.kakaoOpenProfileUrl
                            ? '오픈프로필 연결됨'
                            : '오픈프로필 링크 설정'}
                        </button>
                      </div>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="오픈프로필 닉네임 또는 연락처"
                        value={kakaoRecipient}
                        onChange={(e) => setKakaoRecipient(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-gold"
                          style={{ flex: 1, background: 'linear-gradient(135deg, #facc15, #eab308)', color: '#1c1917' }}
                          disabled={busyAction}
                          onClick={() => handleDispatch('kakao', { openProfile: true })}
                        >
                          {capabilities?.kakaoConfigured ? (
                            <Send size={14} />
                          ) : capabilities?.kakaoOpenProfileUrl ? (
                            <ExternalLink size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                          {capabilities?.kakaoConfigured
                            ? '카톡 API 실발송'
                            : capabilities?.kakaoOpenProfileUrl
                            ? '복사 + 오픈프로필 열기 & 완료'
                            : '해석본 복사 & 발송완료'}
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => copyText(`kakao_copy_${selectedReading.id}`, draftText)}
                          disabled={!draftText.trim()}
                          title="해석본 클립보드만 복사"
                        >
                          {copiedKey === `kakao_copy_${selectedReading.id}` ? <Check size={13} /> : <Copy size={13} />}
                          복사
                        </button>
                        {capabilities?.kakaoOpenProfileUrl && (
                          <a
                            href={capabilities.kakaoOpenProfileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost"
                            style={{ textDecoration: 'none', color: '#fde047', borderColor: 'rgba(250,225,0,0.35)' }}
                            title="내 카카오톡 오픈프로필 바로 열기"
                          >
                            <ExternalLink size={13} />
                            오픈프로필
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Email Box */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(212,175,55,0.22)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#f3dc93' }}>
                          <Mail size={15} />
                          이메일 발송
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('settings')}
                          style={{
                            fontSize: 11,
                            padding: '2px 8px',
                            borderRadius: 999,
                            border: `1px solid ${capabilities?.emailConfigured ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.45)'}`,
                            background: capabilities?.emailConfigured ? 'rgba(52,211,153,0.14)' : 'rgba(248,113,113,0.12)',
                            color: capabilities?.emailConfigured ? '#6ee7b7' : '#fca5a5',
                            cursor: 'pointer',
                          }}
                        >
                          {capabilities?.emailConfigured ? 'SMTP 실발송 가능' : 'SMTP 미연동 · 설정하기'}
                        </button>
                      </div>
                      <input
                        type="email"
                        className="arcana-input"
                        placeholder="customer@email.com"
                        value={emailRecipient}
                        onChange={(e) => setEmailRecipient(e.target.value)}
                      />
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="이메일 제목"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn-gold"
                          style={{ flex: 1 }}
                          disabled={busyAction}
                          onClick={() => handleDispatch('email')}
                        >
                          <Send size={14} />
                          이메일 발송
                        </button>
                        {emailRecipient && (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() =>
                              copyText(
                                `email_copy_${selectedReading.id}`,
                                `제목: ${emailSubject}\n\n${draftText}`
                              )
                            }
                            disabled={!draftText.trim()}
                            title="이메일 제목 및 본문 복사"
                          >
                            {copiedKey === `email_copy_${selectedReading.id}` ? <Check size={13} /> : <Copy size={13} />}
                            {copiedKey === `email_copy_${selectedReading.id}` ? '복사됨' : '본문 복사'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Dispatch Logs */}
                  {selectedReading.dispatchLogs.length > 0 && (
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#f3dc93', marginBottom: 8 }}>
                        발송 이력
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {selectedReading.dispatchLogs.map((log) => (
                          <div
                            key={log.id}
                            style={{
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid rgba(255,255,255,0.08)',
                              fontSize: 12,
                              display: 'flex',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 8,
                            }}
                          >
                            <div>
                              <strong style={{ color: '#fff8e1' }}>{log.channel.toUpperCase()}</strong> → {log.recipient}{' '}
                              <span style={{ color: '#9c92bc' }}>({log.provider} · {log.status})</span>
                              {log.error_message && <span style={{ color: '#f87171', marginLeft: 8 }}>{log.error_message}</span>}
                            </div>
                            <div style={{ color: '#7f73a3' }}>{new Date(log.created_at).toLocaleString('ko-KR')}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: One-Time Passcodes */}
        {activeTab === 'passcodes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Mobile Public Access & QR Banner */}
            <section
              className="arcana-panel"
              style={{
                padding: '18px 20px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                borderColor: 'rgba(212, 175, 55, 0.4)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 260, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: '#f3dc93' }}>
                  <Globe size={16} />
                  핸드폰 접속 주소 (초대링크 · QR코드 기준)
                </div>
                <div style={{ fontSize: 13, color: '#fff8e1', wordBreak: 'break-all' }}>
                  {network?.publicUrl ? (
                    <>
                      <span style={{ color: '#6ee7b7', fontWeight: 700, marginRight: 8 }}>[LTE/5G 공개 HTTPS]</span>
                      <code>{network.publicUrl}</code>
                    </>
                  ) : (
                    <>
                      <span style={{ color: '#fde68a', fontWeight: 700, marginRight: 8 }}>
                        [{network?.tunnelStatus === 'starting' ? '공개 URL 연결 중...' : '로컬 주소'}]
                      </span>
                      <code>{mobileBaseUrl}</code>
                    </>
                  )}
                </div>
                {network?.lanUrls && network.lanUrls.length > 0 && (
                  <div style={{ fontSize: 11.5, color: '#9c92bc' }}>
                    같은 Wi-Fi 주소: <code>{network.lanUrls[0]}</code> · 운영자 모바일 접속: <code>{mobileBaseUrl}/admin</code>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => copyText('mobile_home', mobileBaseUrl)}
                  style={{ fontSize: 12 }}
                >
                  {copiedKey === 'mobile_home' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedKey === 'mobile_home' ? '주소 복사됨' : '고객 주소 복사'}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() =>
                    setQrModal({
                      title: '내담자용 모바일 접속 QR',
                      subtitle: '고객이 휴대폰으로 스캔해 일회성 코드를 입력하는 화면입니다.',
                      url: mobileBaseUrl,
                    })
                  }
                  style={{ fontSize: 12 }}
                >
                  <QrCode size={14} />
                  고객 화면 QR
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() =>
                    setQrModal({
                      title: '운영자 콘솔 모바일 QR',
                      subtitle: '내 핸드폰에서 운영자 콘솔(/admin)을 바로 열 때 스캔하세요.',
                      url: `${mobileBaseUrl}/admin`,
                    })
                  }
                  style={{ fontSize: 12 }}
                >
                  <Smartphone size={14} />
                  운영자 QR
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleRestartTunnel}
                  disabled={busyAction}
                  style={{ fontSize: 12 }}
                >
                  <RefreshCw size={13} />
                  공개 URL 재연결
                </button>
              </div>
            </section>

            {/* Create Passcode Form */}
            <section className="arcana-panel" style={{ padding: 24 }}>
              <h2 style={{ margin: '0 0 16px', fontSize: 18, color: '#fff8e1', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Plus size={18} color="#d4af37" />
                새 일회성 입장 코드 발급
              </h2>
              <form
                onSubmit={handleCreatePasscode}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 12,
                  alignItems: 'end',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>고객명 (선택)</label>
                  <input
                    type="text"
                    className="arcana-input"
                    placeholder="예: 김하늘"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>커스텀 코드 (비우면 자동생성)</label>
                  <input
                    type="text"
                    className="arcana-input"
                    placeholder="예: LOVE-01"
                    value={newCustomCode}
                    onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>허용 섹터</label>
                  <select className="arcana-input" value={newSector} onChange={(e) => setNewSector(e.target.value)}>
                    <option value="">고객 자유 선택</option>
                    {SECTORS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label} 고정
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>뽑을 카드 장수</label>
                  <select className="arcana-input" value={newCardCount} onChange={(e) => setNewCardCount(Number(e.target.value))}>
                    <option value={1}>1장 (원카드)</option>
                    <option value={3}>3장 (요약 스프레드)</option>
                    <option value={5}>5장 (기본 질문 덱)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>타로 덱 구성</label>
                  <select
                    className="arcana-input"
                    value={newDeckScope}
                    onChange={(e) => setNewDeckScope(e.target.value as 'major' | 'full')}
                  >
                    <option value="major">메이저 아르카나 22장</option>
                    <option value="full">풀 덱 78장 (메이저+마이너)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>정/역방향</label>
                  <select
                    className="arcana-input"
                    value={newAllowReversed ? 'yes' : 'no'}
                    onChange={(e) => setNewAllowReversed(e.target.value === 'yes')}
                  >
                    <option value="yes">정방향 + 역방향</option>
                    <option value="no">정방향만 사용</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>유효 기간</label>
                  <select className="arcana-input" value={newExpiresHours} onChange={(e) => setNewExpiresHours(e.target.value)}>
                    <option value="24">24시간</option>
                    <option value="72">72시간 (3일)</option>
                    <option value="168">7일</option>
                    <option value="">무제한 (사용 시 소진)</option>
                  </select>
                </div>

                <button type="submit" className="btn-gold" disabled={busyAction} style={{ height: 44 }}>
                  <KeyRound size={15} />
                  코드 발급
                </button>
              </form>
            </section>

            {/* Passcode List */}
            <section className="arcana-panel" style={{ padding: 20, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(212,175,55,0.22)', color: '#f3dc93', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px' }}>입장 코드</th>
                    <th style={{ padding: '10px 12px' }}>상태</th>
                    <th style={{ padding: '10px 12px' }}>고객명</th>
                    <th style={{ padding: '10px 12px' }}>설정</th>
                    <th style={{ padding: '10px 12px' }}>발급일</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right' }}>작업</th>
                  </tr>
                </thead>
                <tbody>
                  {passcodes.map((p) => {
                    const st = STATUS_META[p.status] || STATUS_META.unused;
                    const inviteUrl = `${mobileBaseUrl}/?code=${encodeURIComponent(p.code)}`;
                    const kakaoInviteText = [
                      '🌙 [루미나 타로] 프라이빗 타로 리딩 초대',
                      p.customer_name ? `${p.customer_name}님, 아래 링크로 접속해 타로 카드를 뽑아주세요.` : '아래 링크로 접속해 타로 카드를 뽑아주세요.',
                      '',
                      `• 바로 접속 링크: ${inviteUrl}`,
                      `• 일회성 입장 코드: ${p.code}`,
                      `• 설정: ${p.card_count}장 뽑기 (${p.deck_scope === 'full' ? '78장 풀 덱' : '메이저 22장'})`,
                      '',
                      '카드 선택 완료 후 결과는 마스터에게 전달되며 코드는 자동 소진됩니다.',
                    ].join('\n');
                    return (
                      <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <td style={{ padding: '12px', fontWeight: 700, color: '#fff8e1' }} className="font-display">
                          {p.code}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span
                            style={{
                              padding: '3px 9px',
                              borderRadius: 999,
                              fontSize: 11,
                              background: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
                            }}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td style={{ padding: '12px', color: '#ede9fe' }}>{p.customer_name || '-'}</td>
                        <td style={{ padding: '12px', color: '#b4a9d6', fontSize: 12 }}>
                          {p.card_count}장 · {p.deck_scope === 'full' ? '78장' : '22장'} ·{' '}
                          {p.allow_reversed ? '정/역' : '정방향'}
                          {p.allowed_sector ? ` · ${SECTORS.find((s) => s.id === p.allowed_sector)?.label}` : ''}
                        </td>
                        <td style={{ padding: '12px', color: '#9c92bc', fontSize: 12 }}>
                          {new Date(p.created_at).toLocaleString('ko-KR')}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6 }}>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ padding: '6px 10px', fontSize: 12 }}
                              onClick={() => copyText(`code_${p.id}`, p.code)}
                            >
                              {copiedKey === `code_${p.id}` ? <Check size={13} /> : <Copy size={13} />}
                              코드
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ padding: '6px 10px', fontSize: 12 }}
                              onClick={() => copyText(`url_${p.id}`, inviteUrl)}
                            >
                              {copiedKey === `url_${p.id}` ? <Check size={13} /> : <Link2 size={13} />}
                              링크
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ padding: '6px 10px', fontSize: 12, color: '#fde047', borderColor: 'rgba(250,225,0,0.35)' }}
                              onClick={() => copyText(`kakao_inv_${p.id}`, kakaoInviteText)}
                            >
                              {copiedKey === `kakao_inv_${p.id}` ? <Check size={13} /> : <MessageSquare size={13} />}
                              {copiedKey === `kakao_inv_${p.id}` ? '복사됨' : '카톡 초대'}
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ padding: '6px 9px', fontSize: 12 }}
                              onClick={() =>
                                setQrModal({
                                  title: `입장 코드 QR (${p.code})`,
                                  subtitle: `${p.customer_name || '내담자'} · ${p.card_count}장 뽑기 — 스캔 시 비번이 자동 입력됩니다.`,
                                  url: inviteUrl,
                                })
                              }
                              title="QR코드로 바로 접속"
                            >
                              <QrCode size={13} />
                            </button>
                            {p.reading_id && (
                              <button
                                type="button"
                                className="btn-gold"
                                style={{ padding: '6px 10px', fontSize: 12 }}
                                onClick={() => {
                                  setSelectedReadingId(p.reading_id);
                                  setActiveTab('readings');
                                }}
                              >
                                결과 보기
                              </button>
                            )}
                            {(p.status === 'unused' || p.status === 'in_progress') && (
                              <button
                                type="button"
                                className="btn-ghost"
                                style={{ padding: '6px 10px', fontSize: 12, color: '#fca5a5' }}
                                onClick={() => handleRevokePasscode(p.id)}
                                title="코드 회수"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {/* TAB 3: API & Server Delivery Settings */}
        {activeTab === 'settings' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: 20,
              alignItems: 'start',
            }}
          >
            {/* Email SMTP Panel */}
            <form onSubmit={handleSaveSettings} className="arcana-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 18, color: '#fff8e1', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={18} color="#d4af37" />
                  이메일 실발송 (SMTP) 서버 연결
                </h2>
                <span
                  style={{
                    fontSize: 11.5,
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: capabilities?.emailConfigured ? 'rgba(52,211,153,0.14)' : 'rgba(248,113,113,0.14)',
                    color: capabilities?.emailConfigured ? '#6ee7b7' : '#fca5a5',
                    border: `1px solid ${capabilities?.emailConfigured ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.45)'}`,
                  }}
                >
                  {capabilities?.emailConfigured ? '연동 완료' : '미연동'}
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: '#b4a9d6', lineHeight: 1.6, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
                Gmail · 네이버 · 다음 메일의 <strong>앱 비밀번호</strong>를 입력하면 고객 이메일로 예쁜 카드 결과 HTML 메일이 즉시 실제 발송됩니다.
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, color: '#9c92bc', alignSelf: 'center', marginRight: 4 }}>빠른 프리셋:</span>
                {[
                  { label: 'Gmail', host: 'smtp.gmail.com', port: '465', secure: true },
                  { label: '네이버', host: 'smtp.naver.com', port: '465', secure: true },
                  { label: '카카오/다음', host: 'smtp.daum.net', port: '465', secure: true },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="btn-ghost"
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        smtpHost: preset.host,
                        smtpPort: preset.port,
                        smtpSecure: preset.secure,
                      }))
                    }
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>SMTP 호스트</label>
                  <input
                    type="text"
                    className="arcana-input"
                    placeholder="smtp.gmail.com"
                    value={settingsForm.smtpHost}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, smtpHost: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>포트 / SSL</label>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input
                      type="text"
                      className="arcana-input"
                      placeholder="465"
                      value={settingsForm.smtpPort}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, smtpPort: e.target.value }))}
                    />
                    <label style={{ fontSize: 11.5, color: '#ddd6fe', display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                      <input
                        type="checkbox"
                        checked={settingsForm.smtpSecure}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, smtpSecure: e.target.checked }))}
                      />
                      SSL
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>이메일 계정 (로그인 ID)</label>
                <input
                  type="email"
                  className="arcana-input"
                  placeholder="myid@gmail.com 또는 myid@naver.com"
                  value={settingsForm.smtpUser}
                  onChange={(e) => setSettingsForm((p) => ({ ...p, smtpUser: e.target.value }))}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>
                  앱 비밀번호 {settingsForm.hasSmtpPass && <span style={{ color: '#6ee7b7' }}>(현재 저장됨: {settingsForm.smtpPassMasked})</span>}
                </label>
                <input
                  type="password"
                  className="arcana-input"
                  placeholder={settingsForm.hasSmtpPass ? '변경할 때만 새로 입력' : 'Google / Naver 16자리 앱 비밀번호'}
                  value={settingsForm.smtpPass}
                  onChange={(e) => setSettingsForm((p) => ({ ...p, smtpPass: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>보내는 사람 이름</label>
                  <input
                    type="text"
                    className="arcana-input"
                    value={settingsForm.smtpFromName}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, smtpFromName: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>발신 표시 이메일 (선택)</label>
                  <input
                    type="email"
                    className="arcana-input"
                    placeholder="비우면 로그인 계정 사용"
                    value={settingsForm.smtpFromEmail}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, smtpFromEmail: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="submit" className="btn-gold" disabled={busyAction} style={{ flex: 1 }}>
                  <Save size={14} />
                  SMTP 설정 저장
                </button>
                <button type="button" className="btn-ghost" disabled={busyAction} onClick={handleVerifyEmail}>
                  <Check size={14} />
                  연결 확인
                </button>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, display: 'flex', gap: 8 }}>
                <input
                  type="email"
                  className="arcana-input"
                  placeholder="테스트 수신 이메일 주소"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                />
                <button type="button" className="btn-ghost" disabled={busyAction} onClick={handleTestEmail} style={{ whiteSpace: 'nowrap' }}>
                  <Send size={13} />
                  테스트 메일 발송
                </button>
              </div>
            </form>

            {/* KakaoTalk API Panel */}
            <form onSubmit={handleSaveSettings} className="arcana-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 18, color: '#fff8e1', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MessageSquare size={18} color="#fde047" />
                  카카오톡 실발송 API 연결
                </h2>
                <span
                  style={{
                    fontSize: 11.5,
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: capabilities?.kakaoConfigured ? 'rgba(52,211,153,0.14)' : 'rgba(250,225,0,0.12)',
                    color: capabilities?.kakaoConfigured ? '#6ee7b7' : '#fde047',
                    border: `1px solid ${capabilities?.kakaoConfigured ? 'rgba(52,211,153,0.45)' : 'rgba(250,225,0,0.35)'}`,
                  }}
                >
                  {capabilities?.kakaoModeLabel || '수동 복사 모드'}
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: '#b4a9d6', lineHeight: 1.6, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
                <strong>수동복사 · 오픈프로필</strong> 모드를 선택해 내 카카오톡 오픈프로필/오픈채팅 링크를 등록하면, 발송 시 해석본이 자동 복사되고 오픈채팅 창이 바로 열려 붙여넣기(`Ctrl+V`)로 보낼 수 있습니다. (고객 화면에도 오픈프로필 입장 버튼이 표시됩니다.)
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 6 }}>발송 방식 선택</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {[
                    { id: 'manual', label: '수동복사 · 오픈프로필 (추천)' },
                    { id: 'solapi', label: '솔라피 (친구톡/알림톡)' },
                    { id: 'aligo', label: '알리고 (알림톡 API)' },
                    { id: 'webhook', label: '커스텀 웹훅 서버' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSettingsForm((p) => ({ ...p, kakaoProvider: opt.id as DeliverySettingsForm['kakaoProvider'] }))}
                      style={{
                        padding: '9px 10px',
                        borderRadius: 10,
                        fontSize: 12.5,
                        fontWeight: settingsForm.kakaoProvider === opt.id ? 700 : 500,
                        border: `1px solid ${settingsForm.kakaoProvider === opt.id ? '#fde047' : 'rgba(255,255,255,0.1)'}`,
                        background: settingsForm.kakaoProvider === opt.id ? 'rgba(250,225,0,0.14)' : 'rgba(255,255,255,0.02)',
                        color: settingsForm.kakaoProvider === opt.id ? '#fde047' : '#b4a9d6',
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {settingsForm.kakaoProvider === 'manual' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>
                      내 카카오톡 오픈프로필 / 1:1 오픈채팅 링크
                    </label>
                    <input
                      type="url"
                      className="arcana-input"
                      placeholder="https://open.kakao.com/o/... 또는 https://open.kakao.com/me/..."
                      value={settingsForm.kakaoOpenProfileUrl}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoOpenProfileUrl: e.target.value }))}
                    />
                  </div>
                  {settingsForm.kakaoOpenProfileUrl.trim() && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <a
                        href={settingsForm.kakaoOpenProfileUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost"
                        style={{ fontSize: 12, textDecoration: 'none', color: '#fde047', borderColor: 'rgba(250,225,0,0.35)' }}
                      >
                        <ExternalLink size={13} />
                        등록한 오픈프로필 링크 열어보기
                      </a>
                    </div>
                  )}
                </div>
              )}

              {settingsForm.kakaoProvider === 'solapi' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>Solapi API Key</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="NCS..."
                        value={settingsForm.solapiApiKey}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, solapiApiKey: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>
                        API Secret {settingsForm.hasSolapiApiSecret && <span style={{ color: '#6ee7b7' }}>(저장됨)</span>}
                      </label>
                      <input
                        type="password"
                        className="arcana-input"
                        placeholder={settingsForm.hasSolapiApiSecret ? '변경할 때만 입력' : 'Solapi API Secret'}
                        value={settingsForm.solapiApiSecret}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, solapiApiSecret: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>카카오 채널 PFID (필수)</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="KA01PF..."
                        value={settingsForm.kakaoPfId}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoPfId: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>알림톡 템플릿 ID (비우면 친구톡)</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="KA01TP... (선택)"
                        value={settingsForm.kakaoTemplateId}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoTemplateId: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>발신번호 (등록된 경우 선택)</label>
                    <input
                      type="text"
                      className="arcana-input"
                      placeholder="01012345678"
                      value={settingsForm.kakaoSenderPhone}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoSenderPhone: e.target.value }))}
                    />
                  </div>
                </>
              )}

              {settingsForm.kakaoProvider === 'aligo' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>Aligo User ID</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="Aligo ID"
                        value={settingsForm.aligoUserId}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, aligoUserId: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>
                        API Key {settingsForm.hasAligoApiKey && <span style={{ color: '#6ee7b7' }}>(저장됨)</span>}
                      </label>
                      <input
                        type="password"
                        className="arcana-input"
                        placeholder={settingsForm.hasAligoApiKey ? '변경할 때만 입력' : 'Aligo API Key'}
                        value={settingsForm.aligoApiKey}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, aligoApiKey: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>Sender Key (채널키)</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="발신프로필 키"
                        value={settingsForm.kakaoPfId}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoPfId: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>템플릿 코드 (tpl_code)</label>
                      <input
                        type="text"
                        className="arcana-input"
                        placeholder="승인된 템플릿 코드"
                        value={settingsForm.kakaoTemplateId}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoTemplateId: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>등록된 발신번호</label>
                    <input
                      type="text"
                      className="arcana-input"
                      placeholder="01012345678"
                      value={settingsForm.kakaoSenderPhone}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoSenderPhone: e.target.value }))}
                    />
                  </div>
                </>
              )}

              {settingsForm.kakaoProvider === 'webhook' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>웹훅 URL (POST JSON)</label>
                    <input
                      type="url"
                      className="arcana-input"
                      placeholder="https://hook.eu2.make.com/..."
                      value={settingsForm.kakaoWebhookUrl}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoWebhookUrl: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#b4a9d6', marginBottom: 4 }}>
                      인증 토큰 Bearer (선택) {settingsForm.hasKakaoWebhookToken && <span style={{ color: '#6ee7b7' }}>(저장됨)</span>}
                    </label>
                    <input
                      type="password"
                      className="arcana-input"
                      placeholder={settingsForm.hasKakaoWebhookToken ? '변경할 때만 입력' : 'Authorization Bearer Token'}
                      value={settingsForm.kakaoWebhookToken}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, kakaoWebhookToken: e.target.value }))}
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn-gold" disabled={busyAction} style={{ background: 'linear-gradient(135deg, #facc15, #eab308)', color: '#1c1917' }}>
                <Save size={14} />
                카카오톡 설정 저장
              </button>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="arcana-input"
                  placeholder="테스트 수신 번호 (예: 010-1234-5678)"
                  value={testKakaoTo}
                  onChange={(e) => setTestKakaoTo(e.target.value)}
                />
                <button type="button" className="btn-ghost" disabled={busyAction} onClick={handleTestKakao} style={{ whiteSpace: 'nowrap' }}>
                  <Send size={13} />
                  카톡 테스트
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* QR Code Modal */}
      {qrModal && (
        <div
          onClick={() => setQrModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 4, 12, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <div
            className="arcana-panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 380,
              padding: '24px 22px',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setQrModal(null)}
              style={{ position: 'absolute', top: 14, right: 14, padding: '6px 8px' }}
            >
              <X size={15} />
            </button>
            <h3 style={{ margin: '0 0 6px', fontSize: 18, color: '#fff8e1' }}>{qrModal.title}</h3>
            <p style={{ margin: '0 0 18px', fontSize: 12.5, color: '#b4a9d6', lineHeight: 1.5 }}>{qrModal.subtitle}</p>
            {qrDataUrl && (
              <div
                style={{
                  display: 'inline-block',
                  padding: 10,
                  borderRadius: 16,
                  background: '#fffbeb',
                  border: '2px solid #d4af37',
                  marginBottom: 14,
                }}
              >
                <img src={qrDataUrl} alt="모바일 접속 QR 코드" style={{ width: 220, height: 220, display: 'block' }} />
              </div>
            )}
            <div style={{ fontSize: 11.5, color: '#d4af37', wordBreak: 'break-all', marginBottom: 14 }}>
              {qrModal.url}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-gold"
                onClick={() => copyText('qr_url', qrModal.url)}
                style={{ padding: '9px 16px', fontSize: 13 }}
              >
                {copiedKey === 'qr_url' ? <Check size={14} /> : <Copy size={14} />}
                {copiedKey === 'qr_url' ? '링크 복사됨!' : '접속 링크 복사'}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  setQrModal((prev) =>
                    prev
                      ? prev.url.endsWith('/admin')
                        ? {
                            title: '내담자용 모바일 접속 QR',
                            subtitle: '고객이 휴대폰으로 스캔해 입장하는 화면입니다.',
                            url: mobileBaseUrl,
                          }
                        : {
                            title: '운영자 콘솔 모바일 QR',
                            subtitle: '내 핸드폰에서 운영자 콘솔(/admin)을 바로 열 때 스캔하세요.',
                            url: `${mobileBaseUrl}/admin`,
                          }
                      : null
                  )
                }
                style={{ padding: '9px 14px', fontSize: 12.5 }}
              >
                {qrModal.url.endsWith('/admin') ? '고객용 QR 전환' : '운영자용 QR 전환'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
