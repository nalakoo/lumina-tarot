import React from 'react';

/**
 * Frieren: Beyond Journey's End (장송의 프리렌) inspired anime-watercolor SVG tarot art:
 * - Desaturated sage, dusty cerulean, antique gold, twilight indigo, warm ivory
 * - Thin color-modulated sepia/slate lineart (#5c4a3e / #3b4b6b)
 * - Soft cel-shading with watercolor sky washes, Blue Moon Weed (창월초) blossoms, & translucent mana motes
 */

const LINE = '#4e3f37';
const LINE_COOL = '#35455e';
const SKIN = '#fae7da';
const SKIN_SHADE = '#e6c5b2';

function BlueMoonWeed({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M0 0 Q-1 -6 1 -11" stroke="#5e7c68" strokeWidth="0.9" fill="none" />
      <path d="M0 -4 Q-4 -6 -5 -9" stroke="#6c8c76" strokeWidth="0.8" fill="none" />
      <circle cx="1" cy="-12" r="2.6" fill="#9cc6f0" opacity="0.9" />
      <circle cx="1" cy="-12" r="1.2" fill="#e6f4ff" />
      <circle cx="-2" cy="-10" r="1.8" fill="#7daee0" opacity="0.85" />
      <circle cx="3.5" cy="-10" r="1.7" fill="#b4d7f7" opacity="0.85" />
    </g>
  );
}

function AnimeFace({
  cx,
  cy,
  hairColor,
  hairHighlight,
  eyeColor = '#5b82a8',
  flip = false,
  serene = false,
}: {
  cx: number;
  cy: number;
  hairColor: string;
  hairHighlight: string;
  eyeColor?: string;
  flip?: boolean;
  serene?: boolean;
}) {
  return (
    <g transform={flip ? `translate(${cx * 2}, 0) scale(-1, 1)` : undefined}>
      {/* Neck */}
      <rect x={cx - 2.2} y={cy + 6} width="4.4" height="5" rx="1.5" fill={SKIN_SHADE} />
      {/* Head */}
      <path
        d={`M${cx - 8} ${cy - 4} C${cx - 8} ${cy - 12} ${cx + 8} ${cy - 12} ${cx + 8} ${cy - 4} C${cx + 8} ${cy + 3} ${cx + 4} ${cy + 8} ${cx} ${cy + 8.5} C${cx - 4} ${cy + 8} ${cx - 8} ${cy + 3} ${cx - 8} ${cy - 4} Z`}
        fill={SKIN}
        stroke={LINE}
        strokeWidth="0.7"
      />
      {/* Soft cheek tint */}
      <ellipse cx={cx - 4.2} cy={cy + 2.2} rx="1.7" ry="0.9" fill="#eab3a8" opacity="0.45" />
      <ellipse cx={cx + 4.2} cy={cy + 2.2} rx="1.7" ry="0.9" fill="#eab3a8" opacity="0.45" />
      {/* Anime eyes (understated, calm Frieren expression) */}
      {serene ? (
        <g stroke={LINE} strokeWidth="0.85" fill="none" strokeLinecap="round">
          <path d={`M${cx - 5.2} ${cy + 0.3} Q${cx - 3.4} ${cy + 1.4} ${cx - 1.7} ${cy + 0.3}`} />
          <path d={`M${cx + 1.7} ${cy + 0.3} Q${cx + 3.4} ${cy + 1.4} ${cx + 5.2} ${cy + 0.3}`} />
        </g>
      ) : (
        <g>
          <ellipse cx={cx - 3.5} cy={cy + 0.3} rx="1.5" ry="1.8" fill="#ffffff" />
          <ellipse cx={cx - 3.4} cy={cy + 0.4} rx="1.1" ry="1.4" fill={eyeColor} />
          <circle cx={cx - 3.8} cy={cy - 0.1} r="0.45" fill="#ffffff" />
          <path d={`M${cx - 5.3} ${cy - 1.2} Q${cx - 3.4} ${cy - 2.1} ${cx - 1.7} ${cy - 1.1}`} stroke={LINE} strokeWidth="0.8" fill="none" />

          <ellipse cx={cx + 3.5} cy={cy + 0.3} rx="1.5" ry="1.8" fill="#ffffff" />
          <ellipse cx={cx + 3.4} cy={cy + 0.4} rx="1.1" ry="1.4" fill={eyeColor} />
          <circle cx={cx + 3.0} cy={cy - 0.1} r="0.45" fill="#ffffff" />
          <path d={`M${cx + 1.7} ${cy - 1.1} Q${cx + 3.4} ${cy - 2.1} ${cx + 5.3} ${cy - 1.2}`} stroke={LINE} strokeWidth="0.8" fill="none" />
        </g>
      )}
      {/* Subtle nose & gentle mouth */}
      <path d={`M${cx} ${cy + 2.2} L${cx - 0.4} ${cy + 3.2}`} stroke={LINE} strokeWidth="0.55" strokeLinecap="round" opacity="0.6" />
      <path d={`M${cx - 1.4} ${cy + 5.2} Q${cx} ${cy + 5.9} ${cx + 1.4} ${cy + 5.2}`} stroke={LINE} strokeWidth="0.65" fill="none" strokeLinecap="round" />
      {/* Front anime hair bangs */}
      <path
        d={`M${cx - 9} ${cy - 2} C${cx - 9.5} ${cy - 13} ${cx + 9.5} ${cy - 13} ${cx + 9} ${cy - 2} C${cx + 7.5} ${cy - 5} ${cx + 5} ${cy - 2} ${cx + 3.5} ${cy - 6} C${cx + 1.5} ${cy - 2.5} ${cx - 0.5} ${cy - 2.5} ${cx - 2} ${cy - 6} C${cx - 4.5} ${cy - 2} ${cx - 7} ${cy - 4.5} ${cx - 9} ${cy - 2} Z`}
        fill={hairColor}
        stroke={LINE}
        strokeWidth="0.65"
      />
      {/* Hair highlight ribbon */}
      <path d={`M${cx - 5.5} ${cy - 8} Q${cx} ${cy - 9.5} ${cx + 5.5} ${cy - 8}`} stroke={hairHighlight} strokeWidth="1.2" fill="none" opacity="0.7" strokeLinecap="round" />
    </g>
  );
}

function FrierenAtmosphere({ id }: { id: string }) {
  return (
    <g pointerEvents="none">
      {/* Soft drifting mana motes */}
      <circle cx="22" cy="26" r="1.4" fill="#d9ecff" className="lumina-twinkle" opacity="0.85" />
      <circle cx="96" cy="34" r="1.6" fill="#f7ebc6" className="lumina-twinkle" style={{ animationDelay: '0.7s' }} opacity="0.85" />
      <circle cx="30" cy="96" r="1.1" fill="#e2f1ff" className="lumina-twinkle" style={{ animationDelay: '1.3s' }} opacity="0.75" />
      <circle cx="92" cy="108" r="1.3" fill="#f5e6ba" className="lumina-twinkle" style={{ animationDelay: '1.9s' }} opacity="0.75" />
      <path
        d="M88 22 L89.3 25.5 L92.8 26.8 L89.3 28.1 L88 31.6 L86.7 28.1 L83.2 26.8 L86.7 25.5 Z"
        fill="#f9efd2"
        className="lumina-twinkle"
        style={{ animationDelay: '0.4s' }}
      />
      {/* Watercolor paper & soft frame wash */}
      <rect width="120" height="148" fill={`url(#wash-${id})`} />
      <rect x="4" y="4" width="112" height="140" rx="4" fill="none" stroke="rgba(229, 207, 160, 0.45)" strokeWidth="0.9" />
    </g>
  );
}

// Desaturated Frieren storybook sky palettes: [top, mid, bottom, sun/moon glow]
const FRIEREN_PALETTES: Record<number, [string, string, string, string]> = {
  6: ['#546489', '#a696b3', '#e8ccb8', '#f9e9cf'], // Soft twilight rose meadow
  7: ['#33476b', '#5e7ea6', '#b7cde0', '#f6e7c1'], // Clear highland morning
  8: ['#6d5d53', '#b89674', '#e8d4ad', '#fdf3d7'], // Golden afternoon field
  9: ['#222c44', '#405375', '#7e93ad', '#f7e6b2'], // Snowy dusk lantern
  10: ['#2c2d4d', '#5a5b87', '#9da6c9', '#f4dfa6'], // Ancient astrolabe twilight
  11: ['#3e344b', '#7b5f73', '#c8a69e', '#f5e1b8'], // Quiet cathedral dusk
  12: ['#2e4d59', '#5a8894', '#a8cdc8', '#f7ebd0'], // Serene forest stream
  13: ['#2a3047', '#6a6d8c', '#d8b498', '#fce7c4'], // Dawn over ruins
  14: ['#355175', '#6e99bd', '#cbe0ed', '#faf0d7'], // Soft sky & spring water
  15: ['#241e33', '#4f3a57', '#8b6374', '#e8c4c4'], // Muted nocturnal velvet
  17: ['#1f2d52', '#3f6294', '#86b2d9', '#f7ecc8'], // Starlit Blue Moon Weed pond
  18: ['#1b2342', '#3b4a78', '#7b8cb5', '#f5e8c8'], // Misty moonlit ruins
  19: ['#5b8fb8', '#9ac5de', '#ede0b9', '#fff9e6'], // Gentle sunlit meadow
  21: ['#253054', '#556d96', '#9cc2b8', '#f6e8c2'], // Pastel cosmos & sage laurel
};

export const AnimeMajorArt: React.FC<{ number: number; id: string }> = ({ number, id }) => {
  const [c1, c2, c3, glow] = FRIEREN_PALETTES[number] || FRIEREN_PALETTES[17];

  const renderScene = () => {
    switch (number) {
      case 6: // The Lovers — gentle anime couple in sunlit European flower meadow
        return (
          <g>
            {/* Distant stone archway */}
            <path d="M32 114 L32 62 A28 28 0 0 1 88 62 L88 114" fill="none" stroke="#c8bfa8" strokeWidth="6" opacity="0.45" />
            <circle cx="60" cy="34" r="20" fill={glow} opacity="0.4" />
            <circle cx="60" cy="34" r="10" fill="#fbf0d4" />
            {/* Pastoral sage hills */}
            <path d="M0 112 Q40 98 78 110 Q100 102 120 112 L120 148 L0 148 Z" fill="#7c9881" />
            {/* Left maiden (soft rose-ivory travel cloak) */}
            <path d="M18 148 C18 112 26 96 40 96 C52 96 54 114 54 148 Z" fill="#d9b4b8" stroke={LINE} strokeWidth="0.7" />
            <path d="M24 148 L34 100 L44 102 L48 148 Z" fill="#f3ece1" opacity="0.75" />
            <path d="M26 70 C21 82 22 104 29 112 L48 106 C50 88 48 72 42 68 Z" fill="#8b6c7a" stroke={LINE} strokeWidth="0.65" />
            <AnimeFace cx={39} cy={76} hairColor="#9c7a89" hairHighlight="#d4b8c4" eyeColor="#786b96" serene />
            {/* Right youth (soft slate-navy travel coat) */}
            <path d="M66 148 C66 112 72 95 84 95 C98 95 104 112 104 148 Z" fill="#4f607d" stroke={LINE} strokeWidth="0.7" />
            <path d="M72 98 L82 148 L92 98 Z" fill="#e5dccf" opacity="0.55" />
            <path d="M70 68 C68 82 70 94 74 98 L92 98 C94 82 92 70 86 66 Z" fill="#43526b" />
            <AnimeFace cx={81} cy={75} hairColor="#4e5d78" hairHighlight="#8ea1bf" eyeColor="#5d82a8" serene />
            {/* Blue Moon Weed & soft petals */}
            <BlueMoonWeed x={14} y={142} scale={1.1} />
            <BlueMoonWeed x={106} y={140} scale={1.0} />
            <ellipse cx="60" cy="90" rx="2.2" ry="1.2" transform="rotate(-20 60 90)" fill="#f5d0d6" />
          </g>
        );

      case 7: // The Chariot — noble silver-armored traveler & white/dark steeds
        return (
          <g>
            {/* Highland clouds & distant mountains */}
            <polygon points="0,118 34,82 72,118" fill="#6f87a3" opacity="0.55" />
            <polygon points="48,118 88,78 120,118" fill="#59708c" opacity="0.55" />
            <circle cx="60" cy="44" r="28" fill={glow} opacity="0.25" />
            {/* Flowing slate-blue cloak */}
            <path d="M34 54 L20 104 L52 94 L88 104 L86 54 Z" fill="#4b648a" stroke={LINE_COOL} strokeWidth="0.8" />
            {/* Armor & gold trim */}
            <path d="M42 90 L46 58 L60 54 L74 58 L78 90 Z" fill="#dce2ea" stroke={LINE_COOL} strokeWidth="0.8" />
            <path d="M48 60 L60 72 L72 60" fill="none" stroke="#d4b572" strokeWidth="1.4" />
            <path d="M48 34 C46 48 48 58 52 62 L68 62 C72 58 74 48 72 34 Z" fill="#44526b" />
            <AnimeFace cx={60} cy={42} hairColor="#4f607d" hairHighlight="#99aec9" eyeColor="#4c7ea8" />
            <polygon points="51,31 55.5,24 60,29 64.5,24 69,31" fill="#e0c383" stroke={LINE} strokeWidth="0.6" />
            {/* Carriage & wheels */}
            <path d="M24 88 L96 88 L90 124 L30 124 Z" fill="#3a475e" stroke="#dec388" strokeWidth="1.5" />
            <circle cx="28" cy="122" r="12" fill="#2b3547" stroke="#dec388" strokeWidth="2" />
            <circle cx="92" cy="122" r="12" fill="#2b3547" stroke="#dec388" strokeWidth="2" />
            <path d="M0 128 L120 128 L120 148 L0 148 Z" fill="#77917c" />
          </g>
        );

      case 8: // Strength — serene maiden with flower crown embracing gentle golden lion
        return (
          <g>
            {/* Meadow & warm golden afternoon sky */}
            <path d="M0 112 Q60 98 120 112 L120 148 L0 148 Z" fill="#829e7d" />
            <circle cx="52" cy="46" r="24" fill={glow} opacity="0.35" />
            {/* Infinity symbol */}
            <path d="M40 22 C40 16 49 16 53 22 C57 28 66 28 66 22 C66 16 57 16 53 22 C49 28 40 28 40 22 Z" stroke="#ebd498" strokeWidth="1.6" fill="none" />
            {/* Maiden */}
            <path d="M20 148 C22 104 32 82 48 82 C62 82 68 104 68 148 Z" fill="#f3ede0" stroke={LINE} strokeWidth="0.7" />
            <path d="M32 48 C28 64 28 96 36 104 L58 98 C60 80 58 56 54 46 Z" fill="#9c7a56" stroke={LINE} strokeWidth="0.6" />
            <AnimeFace cx={46} cy={52} hairColor="#ab8762" hairHighlight="#dfc4a4" eyeColor="#6c8c6e" serene />
            {/* Flower crown */}
            <circle cx="38" cy="43" r="2.4" fill="#e6a4ad" />
            <circle cx="46" cy="41" r="2.6" fill="#f2d694" />
            <circle cx="54" cy="43" r="2.4" fill="#9cc6f0" />
            {/* Gentle Lion */}
            <path d="M56 148 C58 108 68 90 84 90 C98 90 106 110 104 148 Z" fill="#cf9e59" stroke={LINE} strokeWidth="0.7" />
            <circle cx="80" cy="86" r="18" fill="#b88346" stroke={LINE} strokeWidth="0.7" />
            <circle cx="78" cy="86" r="11.5" fill="#dfb373" />
            <circle cx="74" cy="84" r="1.4" fill={LINE} />
            <circle cx="82" cy="84" r="1.4" fill={LINE} />
            <path d="M75 89 Q78 92 81 89" stroke={LINE} strokeWidth="1" fill="none" />
            <BlueMoonWeed x={16} y={142} scale={1} />
          </g>
        );

      case 9: // The Hermit — cloaked traveler on misty cliff with glowing mana lantern
        return (
          <g>
            {/* Distant alpine ridges */}
            <polygon points="0,148 36,86 78,148" fill="#3a4c68" />
            <polygon points="48,148 88,78 120,148" fill="#2b3b54" />
            <polygon points="36,86 25,104 40,101 48,104" fill="#dce5ef" opacity="0.45" />
            {/* Lantern light aura */}
            <circle cx="82" cy="66" r="26" fill={glow} opacity="0.35" />
            {/* Traveler cloak & hood */}
            <path d="M22 148 L34 74 C38 56 58 54 64 70 L72 148 Z" fill="#4f5f73" stroke={LINE_COOL} strokeWidth="0.8" />
            <path d="M36 52 C42 40 58 40 62 54 L60 66 L38 66 Z" fill="#5e7087" stroke={LINE_COOL} strokeWidth="0.7" />
            <AnimeFace cx={49} cy={56} hairColor="#cfd6de" hairHighlight="#ffffff" eyeColor="#6c8cb5" serene />
            {/* Wooden staff & starlight lantern */}
            <line x1="66" y1="68" x2="66" y2="148" stroke="#7d6452" strokeWidth="2.2" />
            <line x1="66" y1="68" x2="82" y2="62" stroke="#7d6452" strokeWidth="1.4" />
            <polygon points="82,53 89,62 86,75 78,75 75,62" fill="#f9ecc4" stroke="#b8985a" strokeWidth="1.1" />
            <path d="M82 58 L83.5 63 L88 64.5 L83.5 66 L82 71 L80.5 66 L76 64.5 L80.5 63 Z" fill="#ffffff" />
          </g>
        );

      case 10: // Wheel of Fortune — antique brass celestial astrolabe in twilight clouds
        return (
          <g>
            {/* Soft storybook clouds */}
            <path d="M0 128 Q30 110 60 124 Q90 110 120 128 L120 148 L0 148 Z" fill="#4e5078" opacity="0.65" />
            <path d="M0 24 Q34 12 64 26 Q94 12 120 26 L120 0 L0 0 Z" fill="#3a3b61" opacity="0.6" />
            <circle cx="60" cy="74" r="42" fill={glow} opacity="0.22" />
            {/* Antique brass wheel */}
            <circle cx="60" cy="74" r="34" fill="#393b63" stroke="#dec180" strokeWidth="2.6" />
            <circle cx="60" cy="74" r="26" fill="none" stroke="#f2dfb2" strokeWidth="1" strokeDasharray="3.5 2.5" />
            <circle cx="60" cy="74" r="16" fill="#525482" stroke="#dec180" strokeWidth="1.4" />
            {[0, 45, 90, 135].map((a) => (
              <line
                key={a}
                x1={60 - 33 * Math.cos((a * Math.PI) / 180)}
                y1={74 - 33 * Math.sin((a * Math.PI) / 180)}
                x2={60 + 33 * Math.cos((a * Math.PI) / 180)}
                y2={74 + 33 * Math.sin((a * Math.PI) / 180)}
                stroke="#e8d095"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="60" cy="74" r="6" fill="#f7e8bd" />
            {/* Floating grimoire motifs */}
            <circle cx="22" cy="40" r="6" fill="#9bc2e6" opacity="0.65" />
            <circle cx="98" cy="40" r="6" fill="#e8cfa0" opacity="0.65" />
            <circle cx="22" cy="108" r="6" fill="#a8c9b0" opacity="0.65" />
            <circle cx="98" cy="108" r="6" fill="#d9a7b8" opacity="0.65" />
          </g>
        );

      case 11: // Justice — calm anime arbiter between stone pillars
        return (
          <g>
            {/* Soft stone pillars */}
            <rect x="8" y="10" width="12" height="138" fill="#5a5063" opacity="0.55" />
            <rect x="100" y="10" width="12" height="138" fill="#5a5063" opacity="0.55" />
            <circle cx="60" cy="54" r="28" fill={glow} opacity="0.25" />
            {/* Muted wine & ivory ceremonial robe */}
            <path d="M32 148 L40 74 L60 66 L80 74 L88 148 Z" fill="#8f4b5a" stroke={LINE} strokeWidth="0.75" />
            <path d="M48 74 L60 148 L72 74 Z" fill="#f2ebe0" opacity="0.82" />
            <path d="M46 42 C42 54 44 68 48 72 L72 72 C76 68 78 54 74 42 Z" fill="#3f3b54" />
            <AnimeFace cx={60} cy={48} hairColor="#4e4866" hairHighlight="#8d86ad" eyeColor="#9c5a6c" />
            <polygon points="50,35 55,27 60,33 65,27 70,35" fill="#e0c383" stroke={LINE} strokeWidth="0.6" />
            {/* Silver sword & antique brass scales */}
            <rect x="26" y="36" width="3.2" height="54" rx="1.5" fill="#e5ebf2" stroke={LINE_COOL} strokeWidth="0.7" />
            <rect x="21" y="76" width="13" height="3" rx="1.5" fill="#dec180" />
            <line x1="80" y1="54" x2="104" y2="54" stroke="#dec180" strokeWidth="1.8" />
            <path d="M80 54 L75 72 L85 72 Z" fill="#f5e3b5" opacity="0.85" />
            <path d="M104 54 L99 72 L109 72 Z" fill="#f5e3b5" opacity="0.85" />
          </g>
        );

      case 12: // The Hanged Man — tranquil forest sage suspended from ancient bough
        return (
          <g>
            <path d="M0 24 Q60 32 120 20 L120 30 Q60 40 0 34 Z" fill="#6b5544" stroke={LINE} strokeWidth="0.7" />
            <circle cx="24" cy="34" r="6" fill="#84a88e" opacity="0.85" />
            <circle cx="94" cy="30" r="6.5" fill="#70967b" opacity="0.85" />
            <line x1="60" y1="30" x2="60" y2="54" stroke="#e6d3a3" strokeWidth="2" />
            <circle cx="60" cy="110" r="22" fill={glow} opacity="0.4" />
            <circle cx="60" cy="110" r="14" fill="none" stroke="#f7ebc4" strokeWidth="1.5" strokeDasharray="3.5 2" />
            <path d="M54 52 L66 52 L69 74 L51 74 Z" fill="#b86b6b" />
            <path d="M46 74 L74 74 L68 102 L52 102 Z" fill="#6b96b0" stroke={LINE_COOL} strokeWidth="0.7" />
            <g transform="rotate(180 60 110)">
              <AnimeFace cx={60} cy={110} hairColor="#c8b48a" hairHighlight="#f2e6c9" eyeColor="#5d8aa8" serene />
            </g>
          </g>
        );

      case 13: // Death — dawn horizon & lone silver traveler holding white rose banner
        return (
          <g>
            <circle cx="88" cy="108" r="30" fill={glow} opacity="0.38" />
            <circle cx="88" cy="108" r="14" fill="#f9e6b8" />
            <path d="M0 114 Q60 100 120 114 L120 148 L0 148 Z" fill="#30384f" />
            {/* Traveler silhouette & silver cape */}
            <path d="M24 148 L30 78 L46 66 L62 78 L66 148 Z" fill="#3a445e" stroke={LINE_COOL} strokeWidth="0.75" />
            <path d="M36 46 C34 58 36 68 42 70 L52 70 C56 64 56 54 52 46 Z" fill="#cbd5e1" />
            <AnimeFace cx={45} cy={52} hairColor="#d9e0e8" hairHighlight="#ffffff" eyeColor="#7393b3" serene />
            {/* White rose banner */}
            <line x1="72" y1="30" x2="72" y2="124" stroke="#cbd5e1" strokeWidth="1.8" />
            <path d="M72 32 L106 40 L98 60 L72 56 Z" fill="#3a4063" stroke="#e5cfa0" strokeWidth="1" />
            <circle cx="88" cy="46" r="6" fill="#f7f2eb" />
            <circle cx="88" cy="46" r="2.8" fill="#dfb3ba" />
          </g>
        );

      case 14: // Temperance — serene silver-winged angel pouring luminous mana stream
        return (
          <g>
            {/* Soft watercolor hills & stream */}
            <path d="M0 114 Q38 102 74 114 Q100 106 120 116 L120 148 L0 148 Z" fill="#7c9c88" opacity="0.7" />
            <ellipse cx="60" cy="136" rx="54" ry="14" fill="#82b4d9" opacity="0.65" />
            <circle cx="60" cy="54" r="28" fill={glow} opacity="0.28" />
            {/* Delicate feathered wings */}
            <path d="M46 72 C22 52 14 70 24 94 C34 94 42 86 48 80 Z" fill="#f5f3ee" stroke="#c5ccd6" strokeWidth="0.7" />
            <path d="M74 72 C98 52 106 70 96 94 C86 94 78 86 72 80 Z" fill="#f5f3ee" stroke="#c5ccd6" strokeWidth="0.7" />
            {/* Robes */}
            <path d="M42 148 L48 76 L60 68 L72 76 L78 148 Z" fill="#eef3f8" stroke={LINE_COOL} strokeWidth="0.7" />
            <path d="M46 42 C42 54 44 68 48 72 L72 72 C76 68 78 54 74 42 Z" fill="#d9c091" />
            <AnimeFace cx={60} cy={50} hairColor="#e0c796" hairHighlight="#faf2dc" eyeColor="#5d90b8" serene />
            {/* Chalices & mana water */}
            <polygon points="30,84 40,84 37.5,95 32.5,95" fill="#dec180" stroke={LINE} strokeWidth="0.6" />
            <polygon points="80,102 90,102 87.5,113 82.5,113" fill="#dec180" stroke={LINE} strokeWidth="0.6" />
            <path d="M36 90 C54 88 68 98 84 106" stroke="#bce3ff" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <BlueMoonWeed x={18} y={140} scale={0.95} />
          </g>
        );

      case 15: // The Devil — nocturnal spirit with muted obsidian wings
        return (
          <g>
            <circle cx="60" cy="64" r="34" fill={glow} opacity="0.18" />
            <path d="M52 70 C24 44 12 60 18 92 C30 84 40 84 52 84 Z" fill="#3b2f4a" stroke="#b87a8c" strokeWidth="0.8" />
            <path d="M68 70 C96 44 108 60 102 92 C90 84 80 84 68 84 Z" fill="#3b2f4a" stroke="#b87a8c" strokeWidth="0.8" />
            <path d="M40 148 L46 72 L60 62 L74 72 L80 148 Z" fill="#4f3554" stroke={LINE} strokeWidth="0.7" />
            <AnimeFace cx={60} cy={52} hairColor="#3b2b42" hairHighlight="#7b5e85" eyeColor="#c26b7c" />
            <path d="M52 40 C47 32 45 28 48 23" stroke="#dec180" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M68 40 C73 32 75 28 72 23" stroke="#dec180" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M18 122 Q60 134 102 122" stroke="#d9a0aa" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />
          </g>
        );

      case 17: // The Star — Frieren-inspired silver/cerulean elf maiden by Blue Moon Weed pond
        return (
          <g>
            {/* Luminous 8-pointed star & delicate night stars */}
            <circle cx="60" cy="28" r="20" fill={glow} opacity="0.32" />
            <path d="M60 12 L62.5 25.5 L76 28 L62.5 30.5 L60 44 L57.5 30.5 L44 28 L57.5 25.5 Z" fill="#faf0cf" />
            <circle cx="24" cy="24" r="1.6" fill="#dceeff" />
            <circle cx="34" cy="36" r="1.3" fill="#c7e2ff" />
            <circle cx="96" cy="22" r="1.6" fill="#dceeff" />
            <circle cx="88" cy="38" r="1.3" fill="#c7e2ff" />
            {/* Distant mossy stone ruins & meadow */}
            <path d="M0 108 Q36 94 74 108 Q98 98 120 110 L120 148 L0 148 Z" fill="#3a4c6e" opacity="0.7" />
            <ellipse cx="60" cy="134" rx="58" ry="18" fill="#5b8db8" opacity="0.65" />
            <ellipse cx="60" cy="132" rx="34" ry="5" fill="#cbe5fa" opacity="0.35" />
            {/* Flowing silver-blue Frieren-like twin-tail hair */}
            <path d="M44 64 C32 76 30 102 38 114 L52 106 L58 66 Z" fill="#b7cde3" stroke={LINE_COOL} strokeWidth="0.65" />
            <path d="M72 64 C84 76 86 100 78 112 L66 106 L62 66 Z" fill="#b7cde3" stroke={LINE_COOL} strokeWidth="0.65" />
            {/* Serene kneeling dress */}
            <path d="M40 130 C42 96 50 82 60 82 C70 82 76 96 80 130 Z" fill="#eef4fa" stroke={LINE_COOL} strokeWidth="0.7" />
            <path d="M48 84 L60 98 L72 84" fill="none" stroke="#dec180" strokeWidth="1.2" />
            <AnimeFace cx={60} cy={66} hairColor="#cadcf0" hairHighlight="#ffffff" eyeColor="#6294bd" serene />
            {/* Flowing mana water from silver pitchers */}
            <path d="M42 96 C32 100 28 114 30 130" stroke="#d4ecff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M76 96 C86 100 90 114 88 130" stroke="#d4ecff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            {/* Iconic Blue Moon Weed blossoms */}
            <BlueMoonWeed x={14} y={142} scale={1.15} />
            <BlueMoonWeed x={24} y={145} scale={0.9} />
            <BlueMoonWeed x={104} y={142} scale={1.1} />
          </g>
        );

      case 18: // The Moon — misty twin towers, crescent moon & Blue Moon Weed path
        return (
          <g>
            <circle cx="60" cy="44" r="28" fill={glow} opacity="0.28" />
            <circle cx="60" cy="44" r="17" fill="#f7ebd2" />
            <path d="M64 30 A14 14 0 0 0 64 58 A11 11 0 0 1 64 30 Z" fill="#d9b26f" />
            {/* European stone watchtowers */}
            <rect x="14" y="64" width="16" height="54" fill="#3a4566" stroke="#a6b5d4" strokeWidth="0.8" />
            <polygon points="12,64 22,50 32,64" fill="#4a5880" stroke="#c8d4eb" strokeWidth="0.7" />
            <rect x="90" y="64" width="16" height="54" fill="#3a4566" stroke="#a6b5d4" strokeWidth="0.8" />
            <polygon points="88,64 98,50 108,64" fill="#4a5880" stroke="#c8d4eb" strokeWidth="0.7" />
            {/* Misty meadow & winding path */}
            <path d="M0 114 Q60 102 120 114 L120 148 L0 148 Z" fill="#2c3a57" />
            <path d="M46 148 Q60 114 74 148 Z" fill="#e6d3a7" opacity="0.55" />
            <BlueMoonWeed x={20} y={140} scale={1.05} />
            <BlueMoonWeed x={100} y={140} scale={1.05} />
          </g>
        );

      case 19: // The Sun — peaceful sunlit pastoral meadow
        return (
          <g>
            <circle cx="60" cy="44" r="34" fill={glow} opacity="0.45" />
            <circle cx="60" cy="44" r="18" fill="#faebbd" stroke="#fff9e6" strokeWidth="1.5" />
            <path d="M0 112 Q60 94 120 112 L120 148 L0 148 Z" fill="#7ea37d" />
            <path d="M42 148 L48 98 L60 92 L72 98 L78 148 Z" fill="#f3ece0" stroke={LINE} strokeWidth="0.7" />
            <path d="M47 72 C43 84 44 96 48 100 L72 100 C76 96 77 84 73 72 Z" fill="#d9aa6c" />
            <AnimeFace cx={60} cy={78} hairColor="#e0b579" hairHighlight="#faebc8" eyeColor="#6b9678" />
            <circle cx="24" cy="122" r="6.5" fill="#f2cf66" />
            <circle cx="24" cy="122" r="2.8" fill="#825f3a" />
            <circle cx="96" cy="124" r="6.5" fill="#f2cf66" />
            <circle cx="96" cy="124" r="2.8" fill="#825f3a" />
            <BlueMoonWeed x={40} y={142} scale={0.95} />
          </g>
        );

      case 21: // The World — tranquil celestial maiden inside sage laurel wreath & twilight cosmos
      default:
        return (
          <g>
            {/* Soft aurora ribbons */}
            <path d="M0 44 Q40 26 80 56 T120 38" stroke="#b9c6e8" strokeWidth="5" fill="none" opacity="0.28" />
            <path d="M0 112 Q48 128 88 98 T120 112" stroke="#9ec9bf" strokeWidth="4.5" fill="none" opacity="0.28" />
            <circle cx="60" cy="74" r="42" fill={glow} opacity="0.2" />
            {/* Botanical sage & antique gold laurel wreath */}
            <ellipse cx="60" cy="74" rx="34" ry="46" fill="none" stroke="#7da38a" strokeWidth="5" opacity="0.85" />
            <ellipse cx="60" cy="74" rx="34" ry="46" fill="none" stroke="#e5cfa0" strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Floating scarf / aurora ribbon */}
            <path d="M34 86 C30 70 42 64 60 72 C78 64 90 70 86 86 C80 100 68 92 60 90 C52 92 40 100 34 86 Z" fill="#c7b8db" opacity="0.65" stroke={LINE_COOL} strokeWidth="0.6" />
            {/* Serene traveler figure */}
            <path d="M48 76 L72 76 L67 110 L53 110 Z" fill="#f3ede1" stroke={LINE_COOL} strokeWidth="0.7" />
            <path d="M46 48 C40 60 40 76 46 82 L74 82 C80 76 80 60 74 48 Z" fill="#bccce0" />
            <AnimeFace cx={60} cy={56} hairColor="#cddbed" hairHighlight="#ffffff" eyeColor="#6a90b8" serene />
            {/* Blue Moon Weed accents around wreath */}
            <BlueMoonWeed x={26} y={76} scale={0.9} />
            <BlueMoonWeed x={94} y={76} scale={0.9} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 120 148" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="56%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id={`wash-${id}`} cx="50%" cy="45%" r="68%">
          <stop offset="55%" stopColor="#14182b" stopOpacity="0" />
          <stop offset="100%" stopColor="#14182b" stopOpacity="0.38" />
        </radialGradient>
      </defs>
      <rect width="120" height="148" fill={`url(#sky-${id})`} />
      {renderScene()}
      <FrierenAtmosphere id={id} />
    </svg>
  );
};

const SUIT_THEMES: Record<string, { c1: string; c2: string; glow: string }> = {
  wands: { c1: '#4a322c', c2: '#b87654', glow: '#f5dfb3' },
  cups: { c1: '#263a5c', c2: '#6b9ac4', glow: '#dceeff' },
  swords: { c1: '#263042', c2: '#6c7c94', glow: '#edf2f7' },
  pentacles: { c1: '#274235', c2: '#6a9478', glow: '#f4e3b5' },
};

export const AnimeMinorArt: React.FC<{ suit: string; number: number; id: string }> = ({ suit, number, id }) => {
  const th = SUIT_THEMES[suit] || SUIT_THEMES.wands;
  const pips = Math.min(number, 10);

  return (
    <svg viewBox="0 0 120 148" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`msky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={th.c1} />
          <stop offset="100%" stopColor={th.c2} />
        </linearGradient>
        <radialGradient id={`wash-${id}`} cx="50%" cy="50%" r="65%">
          <stop offset="55%" stopColor="#14182b" stopOpacity="0" />
          <stop offset="100%" stopColor="#14182b" stopOpacity="0.36" />
        </radialGradient>
      </defs>
      <rect width="120" height="148" fill={`url(#msky-${id})`} />
      <circle cx="60" cy="74" r="38" fill={th.glow} opacity="0.2" />

      {suit === 'wands' && (
        <g>
          <path d="M56 38 L64 38 L63 120 L57 120 Z" fill="#825f45" stroke="#e5cfa0" strokeWidth="1" />
          <path d="M60 22 C72 35 70 52 60 58 C50 52 48 35 60 22 Z" fill="#e09a6c" stroke="#f7e6bf" strokeWidth="1" />
          <path d="M64 74 C75 68 77 58 69 54" stroke="#8ab08e" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M56 94 C45 88 43 78 51 74" stroke="#8ab08e" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {suit === 'cups' && (
        <g>
          <path d="M36 44 L84 44 C84 78 70 88 60 88 C50 88 36 78 36 44 Z" fill="#e5cfa0" stroke="#faf2dc" strokeWidth="1.2" />
          <rect x="57" y="88" width="6" height="22" fill="#c7ab73" />
          <rect x="42" y="110" width="36" height="7" rx="3.5" fill="#e5cfa0" />
          <path d="M44 50 Q60 58 76 50" stroke="#9ac9ed" strokeWidth="2.6" fill="none" />
        </g>
      )}
      {suit === 'swords' && (
        <g>
          <polygon points="60,22 66,40 64,94 56,94 54,40" fill="#eef2f6" stroke="#7d8ea6" strokeWidth="1" />
          <rect x="40" y="92" width="40" height="5" rx="2.5" fill="#dec180" />
          <rect x="57" y="97" width="6" height="18" fill="#dec180" />
          <circle cx="60" cy="117" r="4.5" fill="#f5e6ba" />
        </g>
      )}
      {suit === 'pentacles' && (
        <g>
          <circle cx="60" cy="74" r="28" fill="#d9ba7b" stroke="#faf0d7" strokeWidth="1.6" />
          <polygon
            points="60,50 66,67 84,67 70,78 75,95 60,84 45,95 50,78 36,67 54,67"
            fill="#faf0d7"
            stroke="#735a38"
            strokeWidth="1"
          />
        </g>
      )}

      {number >= 11 ? (
        <path d="M42 24 L50 15 L60 21 L70 15 L78 24 Z" fill="#f5e6ba" stroke="#b8985a" strokeWidth="1.1" />
      ) : (
        <g>
          {Array.from({ length: pips }).map((_, i) => (
            <circle key={i} cx={60 + (i - (pips - 1) / 2) * 8} cy={16} r="2" fill="#faf4e4" />
          ))}
        </g>
      )}

      <BlueMoonWeed x={18} y={142} scale={0.9} />
      <FrierenAtmosphere id={id} />
    </svg>
  );
};
