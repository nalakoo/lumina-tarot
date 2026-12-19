import React from 'react';

/**
 * Ornate Dark-Fantasy Minor Arcana Artwork inspired by the user's reference cards
 * (Ace of Swords & Knight of Wands):
 * - Engraved antique bronze/gold rune frame with suit reliefs & corner medallions
 * - Dramatic chiaroscuro elemental landscapes (volcanic peaks, stormy seas, moonlit falls, gilded forest ruins)
 * - Rank-specific compositions for Ace (1), numbered pips (2-10), and Court cards (Page 11, Knight 12, Queen 13, King 14)
 */

function OrnateSuitFrame({ suit, number, id }: { suit: string; number: number; id: string }) {
  const accent =
    suit === 'wands'
      ? '#fb923c'
      : suit === 'cups'
      ? '#38bdf8'
      : suit === 'swords'
      ? '#93c5fd'
      : '#4ade80';

  const roman =
    number === 1
      ? 'I'
      : number === 11
      ? 'P'
      : number === 12
      ? 'KN'
      : number === 13
      ? 'Q'
      : number === 14
      ? 'K'
      : String(number);

  return (
    <g pointerEvents="none">
      {/* Inner vignette */}
      <rect width="120" height="148" fill={`url(#mvig-${id})`} />

      {/* Outer & inner engraved antique gold frame */}
      <rect x="2.5" y="2.5" width="115" height="143" rx="5" fill="none" stroke={`url(#gold-${id})`} strokeWidth="2.8" />
      <rect x="6" y="6" width="108" height="136" rx="3" fill="none" stroke="#6e5324" strokeWidth="0.9" />
      <rect x="7.5" y="7.5" width="105" height="133" rx="2.5" fill="none" stroke={`url(#gold-${id})`} strokeWidth="0.7" opacity="0.85" />

      {/* Side rune ticks */}
      {[28, 42, 56, 70, 84, 98, 112].map((y) => (
        <g key={y} stroke="#b38d46" strokeWidth="0.75" opacity="0.7">
          <line x1="3.8" y1={y} x2="5.6" y2={y + 2} />
          <line x1="114.4" y1={y} x2="116.2" y2={y + 2} />
        </g>
      ))}

      {/* Corner relief medallions */}
      {[
        [7, 7],
        [113, 7],
        [7, 141],
        [113, 141],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy} r="4.6" fill="#231a12" stroke={`url(#gold-${id})`} strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r="1.6" fill={accent} opacity="0.9" />
        </g>
      ))}

      {/* Top center rank cartouche */}
      <path d="M46 2.5 L74 2.5 L70 11 L50 11 Z" fill="#1e1712" stroke={`url(#gold-${id})`} strokeWidth="1" />
      <text
        x="60"
        y="8.8"
        textAnchor="middle"
        fill="#f7e3ab"
        fontSize="6"
        fontWeight="700"
        fontFamily="Cinzel, serif"
      >
        {roman}
      </text>
    </g>
  );
}

function WandIcon({ x, y, scale = 1, angle = 0 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M-2.4 22 L-1.6 -18 L1.6 -18 L2.4 22 Z" fill="#5c361b" stroke="#d4a756" strokeWidth="0.7" />
      {/* Sprouting leaves */}
      <path d="M1.5 -4 Q7 -8 8 -13 Q3 -11 1.5 -4 Z" fill="#65a30d" />
      <path d="M-1.5 5 Q-7 1 -8 -4 Q-3 -2 -1.5 5 Z" fill="#84cc16" />
      {/* Blazing flame tip */}
      <path d="M0 -30 C6 -22 5 -15 0 -13 C-5 -15 -6 -22 0 -30 Z" fill="#fb923c" />
      <path d="M0 -26 C3 -21 2.5 -16 0 -15 C-2.5 -16 -3 -21 0 -26 Z" fill="#fef08a" />
    </g>
  );
}

function SwordIcon({ x, y, scale = 1, angle = 0 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${scale})`}>
      {/* Glowing silver blade */}
      <polygon points="0,-28 2.8,-20 2.2,10 -2.2,10 -2.8,-20" fill="#e2e8f0" stroke="#93c5fd" strokeWidth="0.7" />
      <line x1="0" y1="-24" x2="0" y2="8" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" />
      {/* Winged golden crossguard */}
      <path d="M-9 10 Q-4 6 0 10 Q4 6 9 10 L6 13 L-6 13 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="0.5" />
      <rect x="-1.4" y="13" width="2.8" height="8" fill="#475569" />
      <circle cx="0" cy="22.5" r="2.3" fill="#eab308" stroke="#fef08a" strokeWidth="0.5" />
    </g>
  );
}

function CupIcon({ x, y, scale = 1, angle = 0 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M-9 -12 L9 -12 C9 2 4 6 0 6 C-4 6 -9 2 -9 -12 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="0.8" />
      <path d="M-6 -10 L6 -10 C5 -2 2 1 0 1 C-2 1 -5 -2 -6 -10 Z" fill="#7dd3fc" opacity="0.6" />
      <rect x="-1.5" y="6" width="3" height="10" fill="#b48924" />
      <path d="M-6 16 L6 16 L8 19 L-8 19 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="0.6" />
    </g>
  );
}

function PentacleIcon({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r="11" fill="#ca8a04" stroke="#fef08a" strokeWidth="1" />
      <circle cx="0" cy="0" r="8.6" fill="#78350f" opacity="0.45" />
      <polygon
        points="0,-8 2.2,-2.2 8.2,-2.2 3.3,1.5 5.1,7.4 0,3.8 -5.1,7.4 -3.3,1.5 -8.2,-2.2 -2.2,-2.2"
        fill="#fef08a"
        stroke="#713f12"
        strokeWidth="0.6"
      />
    </g>
  );
}

function getPipPositions(count: number): Array<[number, number, number]> {
  // Returns [x, y, angle] inside safe frame x: 24..96, y: 28..118
  switch (count) {
    case 2:
      return [[42, 68, -10], [78, 68, 10]];
    case 3:
      return [[60, 46, 0], [40, 86, -12], [80, 86, 12]];
    case 4:
      return [[40, 48, 0], [80, 48, 0], [40, 92, 0], [80, 92, 0]];
    case 5:
      return [[38, 46, -6], [82, 46, 6], [60, 70, 0], [38, 96, -6], [82, 96, 6]];
    case 6:
      return [[38, 42, 0], [82, 42, 0], [38, 72, 0], [82, 72, 0], [38, 102, 0], [82, 102, 0]];
    case 7:
      return [[60, 38, 0], [36, 58, 0], [84, 58, 0], [36, 82, 0], [84, 82, 0], [44, 104, 0], [76, 104, 0]];
    case 8:
      return [
        [36, 38, 0], [84, 38, 0],
        [36, 60, 0], [84, 60, 0],
        [36, 84, 0], [84, 84, 0],
        [36, 106, 0], [84, 106, 0],
      ];
    case 9:
      return [
        [34, 40, 0], [60, 40, 0], [86, 40, 0],
        [34, 70, 0], [60, 70, 0], [86, 70, 0],
        [34, 100, 0], [60, 100, 0], [86, 100, 0],
      ];
    case 10:
    default:
      return [
        [34, 36, 0], [86, 36, 0],
        [34, 58, 0], [60, 52, 0], [86, 58, 0],
        [34, 82, 0], [60, 88, 0], [86, 82, 0],
        [34, 106, 0], [86, 106, 0],
      ];
  }
}

function SuitBackground({ suit, id }: { suit: string; id: string }) {
  if (suit === 'wands') {
    return (
      <g>
        <rect width="120" height="148" fill={`url(#bg-${id})`} />
        {/* Erupting volcano silhouette & magma streams */}
        <polygon points="4,142 36,68 72,142" fill="#1c1117" />
        <polygon points="36,68 30,82 42,82" fill="#f97316" opacity="0.85" />
        <path d="M35 74 Q32 98 22 138" stroke="#fb923c" strokeWidth="2.4" fill="none" opacity="0.85" />
        <circle cx="36" cy="64" r="18" fill="#fb923c" opacity="0.22" />
        {/* Cliffside ancient temples & waterfalls */}
        <polygon points="74,142 96,74 118,142" fill="#211622" />
        <rect x="86" y="62" width="22" height="14" fill="#32232c" />
        <polygon points="84,62 97,54 110,62" fill="#47333d" />
        <path d="M98 92 L98 136" stroke="#93c5fd" strokeWidth="2" opacity="0.35" />
        {/* Floating embers */}
        <circle cx="26" cy="52" r="1.2" fill="#fde047" className="lumina-twinkle" />
        <circle cx="88" cy="42" r="1.4" fill="#fb923c" className="lumina-twinkle" style={{ animationDelay: '0.7s' }} />
        <circle cx="64" cy="118" r="1.2" fill="#fde047" className="lumina-twinkle" style={{ animationDelay: '1.3s' }} />
      </g>
    );
  }

  if (suit === 'swords') {
    return (
      <g>
        <rect width="120" height="148" fill={`url(#bg-${id})`} />
        {/* Dramatic storm clouds */}
        <circle cx="24" cy="58" r="24" fill="#1e293b" opacity="0.85" />
        <circle cx="94" cy="44" r="26" fill="#1e293b" opacity="0.8" />
        <circle cx="20" cy="96" r="26" fill="#273552" opacity="0.85" />
        {/* Jagged mountain peaks & stormy ocean waves */}
        <polygon points="62,130 88,82 116,130" fill="#1e293b" />
        <polygon points="80,130 100,92 118,130" fill="#334155" />
        <path d="M6 124 Q34 114 64 126 T116 122 L116 144 L6 144 Z" fill="#0f2544" />
        <path d="M12 132 Q42 122 72 132 T112 130" stroke="#93c5fd" strokeWidth="1.2" fill="none" opacity="0.65" />
        {/* Cosmic nebula glow */}
        <circle cx="60" cy="64" r="34" fill="#60a5fa" opacity="0.18" />
        <circle cx="38" cy="30" r="1.2" fill="#e0f2fe" className="lumina-twinkle" />
        <circle cx="96" cy="28" r="1.3" fill="#bae6fd" className="lumina-twinkle" style={{ animationDelay: '0.9s' }} />
      </g>
    );
  }

  if (suit === 'cups') {
    return (
      <g>
        <rect width="120" height="148" fill={`url(#bg-${id})`} />
        {/* Radiant moonlight & waterfall cliffs */}
        <circle cx="60" cy="40" r="24" fill="#bae6fd" opacity="0.22" />
        <circle cx="60" cy="40" r="12" fill="#e0f2fe" opacity="0.7" />
        <polygon points="4,132 28,74 52,132" fill="#102a4a" />
        <polygon points="72,132 96,70 116,132" fill="#102a4a" />
        <path d="M24 88 L24 128" stroke="#7dd3fc" strokeWidth="3" opacity="0.45" />
        <path d="M96 86 L96 128" stroke="#7dd3fc" strokeWidth="3" opacity="0.45" />
        <ellipse cx="60" cy="128" rx="54" ry="18" fill="#0e7490" opacity="0.75" />
        <ellipse cx="60" cy="126" rx="34" ry="6" fill="#bae6fd" opacity="0.35" />
      </g>
    );
  }

  // Pentacles
  return (
    <g>
      <rect width="120" height="148" fill={`url(#bg-${id})`} />
      {/* Sunlit emerald forest & ancient gilded arch */}
      <circle cx="60" cy="46" r="30" fill="#fde68a" opacity="0.22" />
      <path d="M24 134 L24 64 A36 36 0 0 1 96 64 L96 134" fill="none" stroke="#8c7a4b" strokeWidth="5" opacity="0.45" />
      <path d="M6 116 Q42 100 76 114 Q100 104 116 116 L116 144 L6 144 Z" fill="#14532d" />
      <circle cx="24" cy="126" r="2.2" fill="#fde047" />
      <circle cx="96" cy="124" r="2.2" fill="#fde047" />
    </g>
  );
}

function CourtHero({ suit, number }: { suit: string; number: number }) {
  const isKnight = number === 12;
  const isQueen = number === 13;
  const isKing = number === 14;

  const cloak =
    suit === 'wands'
      ? '#dc2626'
      : suit === 'cups'
      ? '#0284c7'
      : suit === 'swords'
      ? '#3b82f6'
      : '#16a34a';

  const armor =
    suit === 'wands'
      ? '#d4a756'
      : suit === 'cups'
      ? '#cbd5e1'
      : suit === 'swords'
      ? '#e2e8f0'
      : '#eab308';

  const renderSuitWeapon = (x: number, y: number, angle = 0) => {
    if (suit === 'wands') return <WandIcon x={x} y={y} scale={0.95} angle={angle} />;
    if (suit === 'swords') return <SwordIcon x={x} y={y} scale={0.95} angle={angle} />;
    if (suit === 'cups') return <CupIcon x={x} y={y} scale={0.95} angle={angle} />;
    return <PentacleIcon x={x} y={y} scale={0.9} />;
  };

  if (isKnight) {
    // Dramatic winged-steed knight charging like the Knight of Wands reference!
    return (
      <g>
        {/* Blazing / spirit winged steed */}
        <path d="M36 96 C46 76 68 78 78 92 L82 114 L68 114 L64 102 L48 104 L42 118 L32 116 Z" fill="#271d1d" stroke={armor} strokeWidth="1" />
        {/* Wings on steed */}
        <path d="M62 88 C74 76 86 78 82 94 L66 96 Z" fill={armor} opacity="0.88" />
        {/* Steed fiery/mystic mane & tail */}
        <path d="M40 82 C34 72 44 64 52 72" stroke="#fde047" strokeWidth="2.6" fill="none" />
        <path d="M78 96 Q94 92 92 108" stroke={cloak} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        {/* Flowing knight cape */}
        <path d="M58 58 Q88 54 96 72 Q80 76 64 70 Z" fill={cloak} stroke="#fde047" strokeWidth="0.7" />
        {/* Armored knight */}
        <path d="M48 84 L52 58 L64 58 L66 84 Z" fill={armor} stroke="#422006" strokeWidth="0.7" />
        <circle cx="58" cy="49" r="6.5" fill={armor} stroke="#422006" strokeWidth="0.7" />
        <line x1="54" y1="49" x2="62" y2="49" stroke="#1e293b" strokeWidth="1.5" />
        {/* Raised weapon */}
        {renderSuitWeapon(34, 46, -55)}
      </g>
    );
  }

  if (isQueen || isKing) {
    // Royal sovereign seated on carved throne
    return (
      <g>
        <rect x="38" y="46" width="44" height="72" rx="4" fill="#231c2b" stroke="#b38d46" strokeWidth="1.2" />
        <path d="M36 122 L42 74 L60 66 L78 74 L84 122 Z" fill={cloak} stroke="#fde68a" strokeWidth="0.8" />
        <path d="M50 74 L60 122 L70 74 Z" fill={armor} opacity="0.4" />
        <circle cx="60" cy="54" r="8.5" fill="#fae7da" stroke="#4e3f37" strokeWidth="0.7" />
        <path d="M51 54 C52 43 68 43 69 54 C64 50 56 50 51 54 Z" fill={isQueen ? '#e2e8f0' : '#64748b'} />
        <polygon points="51,45 55,36 60,42 65,36 69,45" fill="#eab308" stroke="#fef08a" strokeWidth="0.6" />
        {renderSuitWeapon(86, 82, isKing ? 10 : 0)}
      </g>
    );
  }

  // Page (11) — standing young herald holding emblem
  return (
    <g>
      <path d="M44 124 L48 76 L60 70 L72 76 L76 124 Z" fill={cloak} stroke="#fde68a" strokeWidth="0.8" />
      <circle cx="60" cy="56" r="8.5" fill="#fae7da" stroke="#4e3f37" strokeWidth="0.7" />
      <path d="M51 56 C52 44 68 44 69 56 C64 52 56 52 51 56 Z" fill="#94a3b8" />
      <path d="M49 48 L60 40 L72 47 L67 51 L51 51 Z" fill={armor} />
      {renderSuitWeapon(84, 72, 12)}
    </g>
  );
}

export const MinorTarotArt: React.FC<{ suit: string; number: number; id: string }> = ({ suit, number, id }) => {
  const skyColors =
    suit === 'wands'
      ? ['#1d111a', '#6b271a', '#ea580c']
      : suit === 'swords'
      ? ['#090f24', '#1e3a5f', '#475569']
      : suit === 'cups'
      ? ['#0a1938', '#155e75', '#38bdf8']
      : ['#092218', '#166534', '#65a30d'];

  const renderForeground = () => {
    // Ace (1) — Cosmic starry hand emerging from clouds gripping the sacred suit emblem (matching Ace of Swords reference!)
    if (number === 1) {
      return (
        <g>
          {/* Radiant golden crown + laurel leaves above */}
          <path d="M40 52 Q36 38 46 32" stroke="#84cc16" strokeWidth="1.6" fill="none" />
          <path d="M80 52 Q84 38 74 32" stroke="#84cc16" strokeWidth="1.6" fill="none" />
          <polygon points="56,28 60,20 66,26 72,20 75,29 60,32" fill="#eab308" stroke="#fef08a" strokeWidth="0.6" transform="rotate(14 66 26)" />

          {/* Main giant emblem */}
          <g transform="translate(60, 66) scale(1.45)">
            {suit === 'wands' && <WandIcon x={0} y={0} />}
            {suit === 'swords' && <SwordIcon x={0} y={0} />}
            {suit === 'cups' && <CupIcon x={0} y={0} />}
            {suit === 'pentacles' && <PentacleIcon x={0} y={0} />}
          </g>

          {/* Cosmic starry hand emerging from swirling cloud */}
          <path d="M12 96 Q28 74 44 92 Q48 112 24 118 Z" fill="#1e293b" opacity="0.92" />
          <path d="M30 98 C38 88 54 88 64 92 C68 96 66 106 56 106 L34 106 Z" fill="#60a5fa" stroke="#e0f2fe" strokeWidth="0.9" opacity="0.92" />
          <circle cx="46" cy="96" r="1" fill="#ffffff" />
          <circle cx="54" cy="99" r="1" fill="#ffffff" />
          <circle cx="60" cy="95" r="0.9" fill="#fef08a" />
        </g>
      );
    }

    // Court cards (11-14)
    if (number >= 11) {
      return <CourtHero suit={suit} number={number} />;
    }

    // Numbered pips (2-10) arranged cleanly over the dramatic landscape
    const positions = getPipPositions(number);
    const scale = number <= 4 ? 0.85 : number <= 7 ? 0.68 : 0.56;

    return (
      <g>
        {positions.map(([x, y, angle], idx) => (
          <g key={idx}>
            {suit === 'wands' && <WandIcon x={x} y={y} scale={scale} angle={angle} />}
            {suit === 'swords' && <SwordIcon x={x} y={y} scale={scale} angle={angle} />}
            {suit === 'cups' && <CupIcon x={x} y={y} scale={scale} angle={angle} />}
            {suit === 'pentacles' && <PentacleIcon x={x} y={y} scale={scale * 1.05} />}
          </g>
        ))}
      </g>
    );
  };

  return (
    <svg viewBox="0 0 120 148" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyColors[0]} />
          <stop offset="55%" stopColor={skyColors[1]} />
          <stop offset="100%" stopColor={skyColors[2]} />
        </linearGradient>
        <linearGradient id={`gold-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9c7a38" />
          <stop offset="50%" stopColor="#f5de98" />
          <stop offset="100%" stopColor="#8a6727" />
        </linearGradient>
        <radialGradient id={`mvig-${id}`} cx="50%" cy="50%" r="65%">
          <stop offset="55%" stopColor="#090713" stopOpacity="0" />
          <stop offset="100%" stopColor="#090713" stopOpacity="0.52" />
        </radialGradient>
      </defs>

      <SuitBackground suit={suit} id={id} />
      {renderForeground()}
      <OrnateSuitFrame suit={suit} number={number} id={id} />
    </svg>
  );
};
