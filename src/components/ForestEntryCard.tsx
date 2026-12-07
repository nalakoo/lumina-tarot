import React from 'react';
import { Sparkles } from 'lucide-react';

interface ForestEntryCardProps {
  codeInput: string;
  onChangeCode: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

const CornerVineOrnament: React.FC<{
  positionStyle: React.CSSProperties;
  rotation: string;
  gradId: string;
}> = ({ positionStyle, rotation, gradId }) => (
  <svg
    width="124"
    height="124"
    viewBox="0 0 124 124"
    fill="none"
    aria-hidden="true"
    style={{
      position: 'absolute',
      ...positionStyle,
      transform: `rotate(${rotation})`,
      pointerEvents: 'none',
      zIndex: 4,
    }}
  >
    <defs>
      <linearGradient id={`${gradId}-gold`} x1="0" y1="0" x2="124" y2="124" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff0b3" />
        <stop offset="35%" stopColor="#d4ab46" />
        <stop offset="70%" stopColor="#8d6822" />
        <stop offset="100%" stopColor="#f5d97e" />
      </linearGradient>
      <linearGradient id={`${gradId}-leaf`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86c978" />
        <stop offset="55%" stopColor="#3e7844" />
        <stop offset="100%" stopColor="#1d4426" />
      </linearGradient>
      <linearGradient id={`${gradId}-gem`} x1="18" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#a7f3d0" />
        <stop offset="40%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
    </defs>

    {/* Outer sculpted antique gold & climbing vine */}
    <path
      d="M11 114 C11 56, 11 26, 28 16 C42 9, 76 11, 116 11"
      stroke={`url(#${gradId}-gold)`}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M11 114 C11 56, 11 26, 28 16 C42 9, 76 11, 116 11"
      stroke="#fff6cc"
      strokeOpacity="0.4"
      strokeWidth="1.2"
      strokeLinecap="round"
    />

    {/* Inner curling gold scroll tendrils */}
    <path
      d="M21 96 C21 48, 25 27, 46 21 C64 16, 86 19, 108 19"
      stroke={`url(#${gradId}-gold)`}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M36 36 C46 26, 56 32, 50 42 C45 48, 36 44, 40 38"
      stroke={`url(#${gradId}-gold)`}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M18 68 C7 58, 7 44, 17 44 C23 44, 24 52, 18 54"
      stroke="#5d9458"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M68 18 C58 7, 44 7, 44 17 C44 23, 52 24, 54 18"
      stroke="#5d9458"
      strokeWidth="2.4"
      strokeLinecap="round"
    />

    {/* Botanical shaded ivy leaves */}
    <path d="M40 12 C48 3, 60 6, 55 16 C49 19, 43 17, 40 12 Z" fill={`url(#${gradId}-leaf)`} stroke="#d4ab46" strokeWidth="1" />
    <path d="M74 11 C82 4, 94 7, 88 16 C82 18, 76 17, 74 11 Z" fill={`url(#${gradId}-leaf)`} stroke="#d4ab46" strokeWidth="1" />
    <path d="M12 40 C3 48, 6 60, 16 55 C19 49, 17 43, 12 40 Z" fill={`url(#${gradId}-leaf)`} stroke="#d4ab46" strokeWidth="1" />
    <path d="M11 74 C4 82, 7 94, 16 88 C18 82, 17 76, 11 74 Z" fill={`url(#${gradId}-leaf)`} stroke="#d4ab46" strokeWidth="1" />
    <path d="M29 29 C35 20, 44 21, 41 31 C36 35, 31 33, 29 29 Z" fill={`url(#${gradId}-leaf)`} stroke="#f3dc93" strokeWidth="0.9" />

    {/* Gold bezel setting + 3D faceted emerald gemstone */}
    <path
      d="M22 6 L34 15 L31 31 L15 34 L6 22 L10 10 Z"
      fill="#7c5b1e"
      stroke={`url(#${gradId}-gold)`}
      strokeWidth="2.4"
    />
    <polygon
      points="21,10 30,17 28,28 17,30 10,21 13,13"
      fill={`url(#${gradId}-gem)`}
      stroke="#d1fae5"
      strokeWidth="0.8"
    />
    {/* Facet highlight */}
    <polygon points="18,13 26,17 21,22 14,19" fill="#a7f3d0" fillOpacity="0.45" />
    <circle cx="17" cy="16" r="1.6" fill="#ffffff" fillOpacity="0.85" />
  </svg>
);

const SideVineFlourish: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    width="28"
    height="160"
    viewBox="0 0 28 160"
    fill="none"
    aria-hidden="true"
    style={{
      position: 'absolute',
      top: '50%',
      [side]: -10,
      transform: `translateY(-50%) ${side === 'right' ? 'scaleX(-1)' : ''}`,
      pointerEvents: 'none',
      zIndex: 4,
    }}
  >
    <path d="M14 6 C4 34, 24 62, 12 84 C3 106, 22 130, 14 154" stroke="#609658" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M14 16 C22 24, 22 36, 14 42" stroke="#c89f42" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 114 C22 122, 22 134, 14 142" stroke="#c89f42" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M10 44 C2 48, 2 58, 12 56 Z" fill="#5b9655" stroke="#d4ab46" strokeWidth="0.9" />
    <path d="M15 80 C25 76, 26 88, 15 90 Z" fill="#5b9655" stroke="#d4ab46" strokeWidth="0.9" />
    <path d="M9 116 C1 120, 1 130, 11 128 Z" fill="#5b9655" stroke="#d4ab46" strokeWidth="0.9" />
  </svg>
);

const MedallionKeyEmblem: React.FC = () => (
  <div
    style={{
      position: 'relative',
      width: 96,
      height: 96,
      margin: '-8px auto 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {/* Radiating warm aura */}
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: -8,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(250, 214, 108, 0.32) 0%, rgba(16, 185, 129, 0.14) 48%, transparent 72%)',
        pointerEvents: 'none',
      }}
    />
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="med-gold" x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff3bd" />
          <stop offset="35%" stopColor="#e3b952" />
          <stop offset="70%" stopColor="#946f21" />
          <stop offset="100%" stopColor="#fae08c" />
        </linearGradient>
        <radialGradient id="med-emerald" cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#266e55" />
          <stop offset="65%" stopColor="#0a3326" />
          <stop offset="100%" stopColor="#041912" />
        </radialGradient>
        <linearGradient id="med-key" x1="30" y1="30" x2="66" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffbe0" />
          <stop offset="50%" stopColor="#f5cf6b" />
          <stop offset="100%" stopColor="#c48f29" />
        </linearGradient>
      </defs>

      {/* Ornate wreath outer crown / leaves */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 48 48)`}>
          <path
            d="M48 4 C53 10, 53 16, 48 18 C43 16, 43 10, 48 4 Z"
            fill={deg % 60 === 0 ? 'url(#med-gold)' : '#548c53'}
            stroke="#d4ab46"
            strokeWidth="0.9"
          />
        </g>
      ))}

      {/* Sculpted double gold ring */}
      <circle cx="48" cy="48" r="32" fill="url(#med-emerald)" stroke="url(#med-gold)" strokeWidth="4.2" />
      <circle cx="48" cy="48" r="27" stroke="#fde68a" strokeOpacity="0.45" strokeWidth="1" />

      {/* Glowing golden skeleton key tilted inside */}
      <g transform="rotate(-42 48 48)">
        <circle cx="36" cy="48" r="8.5" fill="none" stroke="url(#med-key)" strokeWidth="3.5" />
        <circle cx="36" cy="48" r="3" fill="#fffbe0" fillOpacity="0.4" />
        <line x1="44.5" y1="48" x2="67" y2="48" stroke="url(#med-key)" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="59" y1="48" x2="59" y2="55" stroke="url(#med-key)" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="65" y1="48" x2="65" y2="54" stroke="url(#med-key)" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

export const ForestEntryCard: React.FC<ForestEntryCardProps> = ({
  codeInput,
  onChangeCode,
  onSubmit,
  loading,
}) => {
  return (
    <section className="forest-entry-frame">
      {/* Continuous ornate inner gold filigree & top/bottom crest */}
      <CornerVineOrnament positionStyle={{ top: -10, left: -10 }} rotation="0deg" gradId="tl" />
      <CornerVineOrnament positionStyle={{ top: -10, right: -10 }} rotation="90deg" gradId="tr" />
      <CornerVineOrnament positionStyle={{ bottom: -10, right: -10 }} rotation="180deg" gradId="br" />
      <CornerVineOrnament positionStyle={{ bottom: -10, left: -10 }} rotation="270deg" gradId="bl" />
      <SideVineFlourish side="left" />
      <SideVineFlourish side="right" />

      {/* Top center golden scroll crest */}
      <svg
        width="180"
        height="20"
        viewBox="0 0 180 20"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -9,
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        <path d="M12 10 C42 2, 68 16, 90 4 C112 16, 138 2, 168 10" stroke="#dfb857" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="90,2 96,10 90,18 84,10" fill="#10b981" stroke="#fde68a" strokeWidth="1.2" />
      </svg>

      {/* Bottom center golden scroll crest */}
      <svg
        width="180"
        height="20"
        viewBox="0 0 180 20"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: -9,
          left: '50%',
          transform: 'translateX(-50%) scaleY(-1)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        <path d="M12 10 C42 2, 68 16, 90 4 C112 16, 138 2, 168 10" stroke="#dfb857" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="90,2 96,10 90,18 84,10" fill="#10b981" stroke="#fde68a" strokeWidth="1.2" />
      </svg>

      {/* Subtle golden spores inside panel */}
      <div aria-hidden="true" className="forest-panel-spores" />

      <div style={{ position: 'relative', zIndex: 3 }}>
        <MedallionKeyEmblem />

        <h1
          style={{
            margin: '0 0 10px',
            fontSize: 25,
            fontWeight: 800,
            color: '#fae6a2',
            letterSpacing: '-0.01em',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.78), 0 0 22px rgba(250, 212, 102, 0.25)',
          }}
        >
          프라이빗 타로 입장
        </h1>
        <p
          style={{
            margin: '0 0 26px',
            fontSize: 13.5,
            color: '#dcece4',
            lineHeight: 1.65,
            wordBreak: 'keep-all',
            textShadow: '0 1px 4px rgba(0,0,0,0.65)',
          }}
        >
          타로 마스터에게 전달받은 <strong style={{ color: '#fff2be' }}>일회성 비밀번호</strong>를 입력하세요.
          <br />
          카드 선택 완료 후 코드는 자동으로 소진됩니다.
        </p>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Beveled Stone & Gilded Bronze Passcode Bar */}
          <div className="forest-code-wrap">
            <span aria-hidden="true" className="forest-code-wing forest-code-wing-l" />
            <input
              type="text"
              className="forest-code-input font-display"
              placeholder="예: ARC-7K2M9P"
              value={codeInput}
              onChange={(e) => onChangeCode(e.target.value.toUpperCase())}
              autoFocus
            />
            <span aria-hidden="true" className="forest-code-wing forest-code-wing-r" />
          </div>

          {/* Sculpted Golden Banner Button with Scroll Filigree Endcaps */}
          <div style={{ position: 'relative', padding: '0 4px' }}>
            <button type="submit" className="forest-enter-btn" disabled={loading}>
              <span aria-hidden="true" className="forest-btn-scroll forest-btn-scroll-l" />
              <span aria-hidden="true" className="forest-btn-sparkles" />
              <Sparkles size={17} style={{ position: 'relative', zIndex: 2 }} />
              <span style={{ position: 'relative', zIndex: 2 }}>
                {loading ? '코드 확인 중...' : '입장하기'}
              </span>
              <span aria-hidden="true" className="forest-btn-scroll forest-btn-scroll-r" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
