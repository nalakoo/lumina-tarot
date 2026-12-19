import React, { useState } from 'react';
import { TarotCardDef } from '../data/tarotDeck';
import { AnimeMajorArt } from './AnimeTarotArt';
import { MinorTarotArt } from './MinorTarotArt';

interface TarotCardViewProps {
  card?: Partial<TarotCardDef> & { id: string; nameKo: string; nameEn: string };
  isReversed?: boolean;
  flipped?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 100, height: 170 },
  md: { width: 158, height: 268 },
  lg: { width: 190, height: 320 },
};

const GENERATED_CARD_ART = new Set([
  ...Array.from({ length: 22 }, (_, i) => `major-${i}`),
  ...['wands', 'cups', 'swords', 'pentacles'].flatMap((suit) =>
    Array.from({ length: 14 }, (_, i) => `${suit}-${i + 1}`)
  ),
]);

export const TarotCardView: React.FC<TarotCardViewProps> = ({
  card,
  isReversed = false,
  flipped = true,
  size = 'md',
  className = '',
}) => {
  const dim = SIZE_MAP[size];
  const isCompact = size === 'sm';
  const [imgFailed, setImgFailed] = useState(false);

  const hasGeneratedArt = Boolean(card?.id && GENERATED_CARD_ART.has(card.id) && !imgFailed);

  return (
    <div
      className={`tarot-card-scene ${className}`}
      style={{ width: dim.width, height: dim.height }}
    >
      <div className={`tarot-card-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* Card Back — Custom Lumina Tarot Anime Celestial Back */}
        <div
          className="tarot-card-face"
          style={{
            background: '#130d29',
            border: '1.5px solid rgba(243, 220, 147, 0.72)',
            boxShadow: '0 10px 26px rgba(0,0,0,0.6), inset 0 0 18px rgba(212, 175, 55, 0.16)',
          }}
        >
          <img
            src="/cards/card-back.jpg"
            alt="루미나 타로 카드 뒷면"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div className="card-holo-sheen" />
        </div>

        {/* Card Front — Anime Illustration + Clean Readable Korean Title */}
        <div
          className="tarot-card-face tarot-card-front"
          style={{
            background: '#120d26',
            border: '1.5px solid rgba(243, 220, 147, 0.8)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.68)',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          {card && (
            <>
              {/* Artwork Canvas (rotated 180deg when reversed so visual orientation matches tarot meaning) */}
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  minHeight: 0,
                  overflow: 'hidden',
                  transform: isReversed ? 'rotate(180deg)' : 'none',
                }}
              >
                {hasGeneratedArt ? (
                  <img
                    src={`/cards/${card.id}.jpg`}
                    alt={card.nameKo}
                    onError={() => setImgFailed(true)}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      background: '#161324',
                      display: 'block',
                    }}
                  />
                ) : card.arcana === 'major' ? (
                  <AnimeMajorArt number={card.number ?? 0} id={card.id} />
                ) : (
                  <MinorTarotArt suit={card.suit || 'wands'} number={card.number ?? 1} id={card.id} />
                )}
                <div className="card-holo-sheen" />
              </div>

              {/* Top floating badge: hide redundant left number when artwork already has Roman numeral */}
              <div
                style={{
                  position: 'absolute',
                  top: isCompact ? 5 : 7,
                  left: isCompact ? 5 : 7,
                  right: isCompact ? 5 : 7,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: hasGeneratedArt ? 'flex-end' : 'space-between',
                  pointerEvents: 'none',
                }}
              >
                {!hasGeneratedArt && (
                  <span
                    className="font-display"
                    style={{
                      padding: isCompact ? '1px 5px' : '2px 7px',
                      borderRadius: 999,
                      fontSize: isCompact ? 8 : 9,
                      fontWeight: 700,
                      background: 'rgba(12, 9, 25, 0.78)',
                      color: '#fde68a',
                      border: '1px solid rgba(243, 220, 147, 0.45)',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {card.arcana === 'major' ? card.roman || card.number : (card.suit || '').toUpperCase()}
                  </span>
                )}

                <span
                  style={{
                    padding: isCompact ? '1px 5px' : '2px 7px',
                    borderRadius: 999,
                    fontSize: isCompact ? 8 : 9,
                    fontWeight: 700,
                    background: isReversed ? 'rgba(120, 53, 15, 0.88)' : 'rgba(49, 46, 129, 0.85)',
                    color: isReversed ? '#fde68a' : '#e0e7ff',
                    border: `1px solid ${isReversed ? 'rgba(251, 191, 36, 0.65)' : 'rgba(165, 180, 252, 0.5)'}`,
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  {isReversed ? '역방향' : '정방향'}
                </span>
              </div>

              {/* Clean bottom title bar */}
              <div
                style={{
                  background: 'linear-gradient(180deg, rgba(22, 26, 44, 0.94), rgba(16, 19, 34, 0.98))',
                  borderTop: '1px solid rgba(229, 207, 160, 0.4)',
                  padding: isCompact ? '4px 6px' : '6px 8px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: isCompact ? 10 : 12.5,
                    fontWeight: 700,
                    color: '#fffbeb',
                    lineHeight: 1.25,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {card.nameKo}
                </div>
                {!isCompact && !hasGeneratedArt && (
                  <div
                    className="font-display"
                    style={{
                      fontSize: 9,
                      color: '#c4b5fd',
                      marginTop: 1,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {card.nameEn}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
