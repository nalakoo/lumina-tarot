import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Mail,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DrawnCard } from '../data/tarotDeck';
import { getSectorById, SECTORS } from '../data/sectors';
import { CardSpreadTable } from '../components/CardSpreadTable';
import { TarotCardView } from '../components/TarotCardView';

type Step = 'passcode' | 'setup' | 'draw' | 'complete';

interface VerifiedPasscode {
  code: string;
  customerName: string;
  allowedSector: string | null;
  cardCount: number;
  allowReversed: boolean;
  deckScope: string;
}

interface SubmittedResult {
  readingId: number;
  shareId: string;
  sector: string;
  sectorLabel: string;
  customerName: string;
  preferredChannel: string;
  drawnCards: DrawnCard[];
  createdAt: string;
}

export const CustomerFlow: React.FC<{ onGoAdmin: () => void }> = ({ onGoAdmin }) => {
  const [step, setStep] = useState<Step>('passcode');
  const [codeInput, setCodeInput] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [passcodeInfo, setPasscodeInfo] = useState<VerifiedPasscode | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Setup step state
  const [sector, setSector] = useState<string>('love');
  const [customerName, setCustomerName] = useState('');
  const [preferredChannel, setPreferredChannel] = useState<'kakao' | 'email' | 'both'>('kakao');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [question, setQuestion] = useState('');

  // Complete step state
  const [result, setResult] = useState<SubmittedResult | null>(null);
  const [copiedType, setCopiedType] = useState<'link' | 'text' | null>(null);
  const [kakaoOpenProfileUrl, setKakaoOpenProfileUrl] = useState('');

  useEffect(() => {
    fetch('/api/public-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.kakaoOpenProfileUrl) setKakaoOpenProfileUrl(data.kakaoOpenProfileUrl);
      })
      .catch(() => {});
  }, []);

  const verifyCode = useCallback(async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setError('일회성 입장 코드를 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const savedToken = sessionStorage.getItem(`tarot_session_${clean}`) || '';
      const res = await fetch('/api/passcode/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, sessionToken: savedToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '코드 확인에 실패했습니다.');
        return;
      }

      sessionStorage.setItem(`tarot_session_${data.passcode.code}`, data.sessionToken);
      setSessionToken(data.sessionToken);
      setPasscodeInfo(data.passcode);
      setCustomerName(data.passcode.customerName || '');
      if (data.passcode.allowedSector) {
        setSector(data.passcode.allowedSector);
      }
      setStep('setup');
    } catch {
      setError('서버와 연결할 수 없습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Support direct link /?code=ARC-XXXXXX
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get('code');
    if (urlCode) {
      setCodeInput(urlCode.toUpperCase());
    }
  }, []);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyCode(codeInput);
  };

  const handleSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if ((preferredChannel === 'kakao' || preferredChannel === 'both') && !customerPhone.trim()) {
      setError('해석본을 받으실 카카오톡 오픈프로필 닉네임 또는 연락처를 입력해주세요.');
      return;
    }
    if ((preferredChannel === 'email' || preferredChannel === 'both') && !customerEmail.trim()) {
      setError('해석본을 받으실 이메일 주소를 입력해주세요.');
      return;
    }
    setStep('draw');
  };

  const handleDrawComplete = useCallback(
    async (drawnCards: DrawnCard[]) => {
      if (!passcodeInfo) return;
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/readings/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: passcodeInfo.code,
            sessionToken,
            customerName: customerName.trim() || '내담자',
            preferredChannel,
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
            sector,
            question: question.trim(),
            drawnCards,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || '결과 전송에 실패했습니다.');
          return;
        }
        sessionStorage.removeItem(`tarot_session_${passcodeInfo.code}`);
        setResult(data);
        setStep('complete');
      } catch {
        setError('결과 전송 중 네트워크 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    },
    [passcodeInfo, sessionToken, customerName, preferredChannel, customerEmail, customerPhone, sector, question]
  );

  const shareUrl = result ? `${window.location.origin}/shared/${result.shareId}` : '';

  const copyShareLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedType('link');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const copyCardsText = async () => {
    if (!result) return;
    const lines = [
      `[루미나 타로] ${result.customerName}님의 ${result.sectorLabel} 뽑은 카드`,
      ...result.drawnCards.map(
        (c, i) => `${i + 1}. ${c.positionLabel}: ${c.nameKo} (${c.isReversed ? '역방향' : '정방향'})`
      ),
      `카드 확인 링크: ${shareUrl}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedType('text');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const activeSector = getSectorById(sector);
  const positions =
    activeSector.positionsByCount[passcodeInfo?.cardCount || 5] ||
    activeSector.positionsByCount[5];

  return (
    <div className="forest-sanctuary">
      {/* Top Bar */}
      <header
        style={{
          padding: '14px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(196, 164, 86, 0.22)',
          background: 'rgba(5, 19, 15, 0.58)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              padding: 2,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f3dc93, #7c6626)',
              boxShadow: '0 0 18px rgba(212,175,55,0.34)',
            }}
          >
            <img
              src="/brand/lumina-logo.jpg"
              alt="루미나 타로 로고"
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#fff8e1', letterSpacing: '-0.01em', textShadow: '0 1px 6px rgba(0,0,0,0.6)' }}>
              루미나 타로
            </div>
            <div className="font-display" style={{ fontSize: 10, color: '#d4af37', letterSpacing: '0.16em' }}>
              LUMINA TAROT
            </div>
          </div>
        </div>

        <button type="button" className="forest-admin-pill" onClick={onGoAdmin}>
          <ShieldCheck size={14} color="#c4f1d6" />
          운영자 페이지
        </button>
      </header>

      {/* Main Container */}
      <main style={{ flex: 1, width: '100%', maxWidth: 1040, margin: '0 auto', padding: '26px 16px 56px' }}>
        {/* Step Progress */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 24,
            flexWrap: 'wrap',
          }}
        >
          {[
            { key: 'passcode', label: '1. 일회성 코드 인증' },
            { key: 'setup', label: '2. 섹터 및 연락처' },
            { key: 'draw', label: '3. 카드 뽑기' },
            { key: 'complete', label: '4. 카드 전달 완료' },
          ].map((item) => {
            const active = step === item.key;
            return (
              <div
                key={item.key}
                style={{
                  padding: '7px 15px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  background: active
                    ? 'linear-gradient(180deg, rgba(164, 126, 46, 0.38), rgba(92, 70, 24, 0.56))'
                    : 'rgba(8, 28, 22, 0.72)',
                  border: `1px solid ${active ? 'rgba(246, 211, 101, 0.8)' : 'rgba(154, 178, 124, 0.34)'}`,
                  color: active ? '#fef3c7' : '#a7c4b5',
                  boxShadow: active ? '0 0 18px rgba(235, 190, 74, 0.34)' : '0 4px 10px rgba(0,0,0,0.35)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>

        {error && (
          <div
            style={{
              maxWidth: 540,
              margin: '0 auto 18px',
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgba(127, 29, 29, 0.65)',
              border: '1px solid rgba(248, 113, 113, 0.55)',
              color: '#fecaca',
              fontSize: 13,
              textAlign: 'center',
              backdropFilter: 'blur(8px)',
            }}
          >
            {error}
          </div>
        )}

        {/* STEP 1: One-Time Passcode (Enchanted Emerald & Gold Vine Frame) */}
        {step === 'passcode' && (
          <section className="forest-entry-frame">
            {/* Corner Ornate Vine & Emerald Gem SVGs */}
            {[
              { top: -4, left: -4, rotate: '0deg' },
              { top: -4, right: -4, rotate: '90deg' },
              { bottom: -4, right: -4, rotate: '180deg' },
              { bottom: -4, left: -4, rotate: '270deg' },
            ].map((pos, idx) => (
              <svg
                key={idx}
                width="64"
                height="64"
                viewBox="0 0 64 64"
                fill="none"
                style={{
                  position: 'absolute',
                  ...pos,
                  transform: `rotate(${pos.rotate})`,
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              >
                <path
                  d="M6 52 C6 26, 20 8, 52 6"
                  stroke="#b89442"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M12 44 C13 24, 24 14, 44 12"
                  stroke="#5b8c5a"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M22 10 C28 4, 34 6, 30 13 C26 15, 22 14, 22 10 Z"
                  fill="#6ea86d"
                  stroke="#c8a852"
                  strokeWidth="1"
                />
                <path
                  d="M10 24 C4 28, 6 34, 13 30 C15 26, 14 22, 10 24 Z"
                  fill="#6ea86d"
                  stroke="#c8a852"
                  strokeWidth="1"
                />
                <polygon
                  points="14,6 20,12 14,18 8,12"
                  fill="#10b981"
                  stroke="#f3dc93"
                  strokeWidth="1.4"
                />
              </svg>
            ))}

            <div className="forest-key-medallion">
              <KeyRound size={28} strokeWidth={2.1} />
            </div>

            <h1
              style={{
                margin: '0 0 10px',
                fontSize: 24,
                fontWeight: 800,
                color: '#f9e59f',
                letterSpacing: '-0.01em',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.7)',
              }}
            >
              프라이빗 타로 입장
            </h1>
            <p
              style={{
                margin: '0 0 24px',
                fontSize: 13,
                color: '#d2e5dc',
                lineHeight: 1.65,
                wordBreak: 'keep-all',
              }}
            >
              타로 마스터에게 전달받은 <strong style={{ color: '#fef3c7' }}>일회성 비밀번호</strong>를 입력하세요.
              <br />
              카드 선택 완료 후 코드는 자동으로 소진됩니다.
            </p>

            <form onSubmit={handlePasscodeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15, position: 'relative', zIndex: 3 }}>
              <div className="forest-code-wrap">
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%) rotate(45deg)',
                    width: 8,
                    height: 8,
                    background: '#34d399',
                    border: '1px solid #f3dc93',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  className="forest-code-input font-display"
                  placeholder="예: ARC-7K2M9P"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  autoFocus
                />
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%) rotate(45deg)',
                    width: 8,
                    height: 8,
                    background: '#34d399',
                    border: '1px solid #f3dc93',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              <button type="submit" className="forest-enter-btn" disabled={loading}>
                <Sparkles size={17} />
                {loading ? '코드 확인 중...' : '입장하기'}
              </button>
            </form>
          </section>
        )}

        {/* STEP 2: Sector & Contact Info */}
        {step === 'setup' && passcodeInfo && (
          <section className="arcana-panel" style={{ maxWidth: 780, margin: '0 auto', padding: '28px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: '#d4af37', marginBottom: 6 }}>
                인증 코드: <strong>{passcodeInfo.code}</strong> · 뽑을 카드 {passcodeInfo.cardCount}장
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>상담 섹터와 수신 연락처를 선택해주세요</h2>
              <p style={{ margin: 0, fontSize: 13, color: '#b4a9d6' }}>
                카드를 뽑으신 후 타로 마스터가 작성한 정식 해석본을 선택하신 채널로 발송해 드립니다.
              </p>
            </div>

            <form onSubmit={handleSetupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* Sector Grid */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 10 }}>
                  1. 보고 싶은 운세 섹터 선택
                  {passcodeInfo.allowedSector && (
                    <span style={{ marginLeft: 8, fontSize: 11, color: '#b4a9d6', fontWeight: 400 }}>
                      (이 입장 코드는 지정된 섹터로 고정되어 있습니다)
                    </span>
                  )}
                </label>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: 12,
                  }}
                >
                  {SECTORS.map((s) => {
                    const isLockedOut = Boolean(passcodeInfo.allowedSector && passcodeInfo.allowedSector !== s.id);
                    const isSelected = sector === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={isLockedOut}
                        onClick={() => setSector(s.id)}
                        style={{
                          textAlign: 'left',
                          padding: '14px 16px',
                          borderRadius: 14,
                          border: `1.5px solid ${isSelected ? s.accent : 'rgba(212, 175, 55, 0.2)'}`,
                          background: isSelected ? 'rgba(212, 175, 55, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                          color: '#f5f2ff',
                          cursor: isLockedOut ? 'not-allowed' : 'pointer',
                          opacity: isLockedOut ? 0.35 : 1,
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: isSelected ? '#fff8e1' : '#ede9fe' }}>
                            {s.label}
                          </span>
                          <span className="font-display" style={{ fontSize: 10, color: s.accent }}>
                            {s.subtitle}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: '#b4a9d6', lineHeight: 1.45 }}>{s.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Info & Delivery Channel */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 6 }}>
                    2. 성함 / 닉네임
                  </label>
                  <input
                    type="text"
                    className="arcana-input"
                    placeholder="예: 김하늘"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 6 }}>
                    3. 해석본 수신 방법
                  </label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { id: 'kakao', label: '카카오톡', icon: MessageSquare },
                      { id: 'email', label: '이메일', icon: Mail },
                      { id: 'both', label: '카톡+이메일', icon: Send },
                    ].map((ch) => {
                      const Icon = ch.icon;
                      const active = preferredChannel === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setPreferredChannel(ch.id as 'kakao' | 'email' | 'both')}
                          style={{
                            flex: '1 1 85px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 5,
                            padding: '10px 8px',
                            borderRadius: 12,
                            border: `1px solid ${active ? '#d4af37' : 'rgba(212, 175, 55, 0.25)'}`,
                            background: active ? 'rgba(212, 175, 55, 0.16)' : 'rgba(255,255,255,0.03)',
                            color: active ? '#f3dc93' : '#b4a9d6',
                            fontSize: 12.5,
                            fontWeight: active ? 700 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          <Icon size={13} />
                          {ch.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                {(preferredChannel === 'kakao' || preferredChannel === 'both') && (
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 6 }}>
                      카카오톡 오픈프로필 닉네임 (또는 연락처)
                    </label>
                    <input
                      type="text"
                      className="arcana-input"
                      placeholder="예: 행운토끼 (오픈채팅 닉네임) 또는 010-1234-5678"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                )}

                {(preferredChannel === 'email' || preferredChannel === 'both') && (
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 6 }}>
                      이메일 주소
                    </label>
                    <input
                      type="email"
                      className="arcana-input"
                      placeholder="example@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#f3dc93', marginBottom: 6 }}>
                  4. 마스터에게 전할 고민 / 질문 (선택)
                </label>
                <textarea
                  className="arcana-input"
                  rows={3}
                  placeholder="현재 상황이나 궁금한 점을 간단히 적어주시면 더욱 정밀한 해석이 가능합니다."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-gold">
                  <Sparkles size={16} />
                  카드 펼치기 & 뽑기 시작
                </button>
              </div>
            </form>
          </section>
        )}

        {/* STEP 3: Spread & Pick Cards */}
        {step === 'draw' && passcodeInfo && (
          <section>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#d4af37', marginBottom: 4 }}>
                {customerName}님의 <strong>{activeSector.label}</strong> 리딩
              </div>
              <h2 style={{ margin: 0, fontSize: 23 }}>마음을 가다듬고 카드를 선택해주세요</h2>
            </div>

            <CardSpreadTable
              deckScope={passcodeInfo.deckScope}
              cardCount={passcodeInfo.cardCount}
              allowReversed={passcodeInfo.allowReversed}
              positionLabels={positions}
              onComplete={handleDrawComplete}
              submitting={loading}
            />
          </section>
        )}

        {/* STEP 4: Drawn Cards Only + Share */}
        {step === 'complete' && result && (
          <section className="arcana-panel" style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(52, 211, 153, 0.14)',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                color: '#6ee7b7',
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              <Check size={14} />
              선택한 카드가 타로 마스터에게 전달되었습니다
            </div>

            <h2 style={{ margin: '0 0 8px', fontSize: 24, color: '#fff8e1' }}>
              {result.customerName}님이 뽑은 {result.sectorLabel} 카드
            </h2>
            <p style={{ margin: '0 auto 28px', maxWidth: 560, fontSize: 13, color: '#b4a9d6', lineHeight: 1.65 }}>
              현재 화면에서는 뽑으신 카드 목록만 표시 및 공유됩니다.
              <br />
              타로 마스터가 카드를 확인한 후, 정성껏 작성한 <strong>해석본을 입력하신 연락처로 발송</strong>해 드립니다.
            </p>

            {/* Drawn Cards Grid */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 22,
                marginBottom: 30,
              }}
            >
              {result.drawnCards.map((card, idx) => (
                <div
                  key={card.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#f3dc93' }}>
                    {idx + 1}. {card.positionLabel}
                  </div>
                  <TarotCardView card={card} isReversed={card.isReversed} flipped={true} size="md" />
                </div>
              ))}
            </div>

            {/* Open Profile Direct Link (if configured) */}
            {kakaoOpenProfileUrl && (result.preferredChannel === 'kakao' || result.preferredChannel === 'both') && (
              <div
                style={{
                  maxWidth: 560,
                  margin: '0 auto 20px',
                  padding: '18px',
                  borderRadius: 14,
                  background: 'rgba(250, 225, 0, 0.08)',
                  border: '1px solid rgba(250, 225, 0, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: '#fde047', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <MessageSquare size={16} />
                  카카오톡 오픈프로필 채팅방에서 결과 받기
                </div>
                <div style={{ fontSize: 12.5, color: '#ede9fe', lineHeight: 1.55 }}>
                  아래 버튼을 눌러 루미나 타로 오픈프로필 채팅방에 닉네임(또는 코드)을 남겨주시면 해석본을 보내드려요.
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={kakaoOpenProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold"
                    style={{
                      background: 'linear-gradient(135deg, #facc15, #eab308)',
                      color: '#1c1917',
                      textDecoration: 'none',
                    }}
                  >
                    <ExternalLink size={15} />
                    카카오톡 오픈프로필 열기
                  </a>
                </div>
              </div>
            )}

            {/* Share Buttons (Card-only!) */}
            <div
              style={{
                maxWidth: 560,
                margin: '0 auto',
                padding: '18px',
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(212, 175, 55, 0.22)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: '#f3dc93', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Share2 size={15} />
                뽑은 카드만 공유하기
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
                <button type="button" className="btn-gold" onClick={copyShareLink}>
                  {copiedType === 'link' ? <Check size={15} /> : <Copy size={15} />}
                  {copiedType === 'link' ? '공유 링크 복사됨!' : '카드 공유 링크 복사'}
                </button>
                <button type="button" className="btn-ghost" onClick={copyCardsText}>
                  {copiedType === 'text' ? <Check size={15} /> : <Copy size={15} />}
                  {copiedType === 'text' ? '카드 텍스트 복사됨!' : '뽑은 카드 내역 복사'}
                </button>
              </div>
              <div style={{ fontSize: 11, color: '#7f73a3', wordBreak: 'break-all' }}>
                공유 링크에는 뽑은 카드와 섹터만 포함되며, 개인 연락처 및 해석본은 노출되지 않습니다.
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
