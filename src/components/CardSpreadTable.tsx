import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Shuffle, Sparkles } from 'lucide-react';
import { DrawnCard, getDeckForScope, TarotCardDef } from '../data/tarotDeck';
import { TarotCardView } from './TarotCardView';

interface SpreadSlotCard {
  card: TarotCardDef;
  isReversed: boolean;
  flipped: boolean;
  positionLabel: string;
}

interface CardSpreadTableProps {
  deckScope: string;
  cardCount: number;
  allowReversed: boolean;
  positionLabels: string[];
  onComplete: (drawnCards: DrawnCard[]) => void;
  submitting: boolean;
}

interface ShuffledItem {
  card: TarotCardDef;
  isReversed: boolean;
  picked: boolean;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const CardSpreadTable: React.FC<CardSpreadTableProps> = ({
  deckScope,
  cardCount,
  allowReversed,
  positionLabels,
  onComplete,
  submitting,
}) => {
  const buildDeck = () =>
    shuffleArray(getDeckForScope(deckScope)).map((card) => ({
      card,
      isReversed: allowReversed ? Math.random() < 0.35 : false,
      picked: false,
    }));

  const [spreadDeck, setSpreadDeck] = useState<ShuffledItem[]>(() => buildDeck());
  const [selectedSlots, setSelectedSlots] = useState<SpreadSlotCard[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const [readyToSubmit, setReadyToSubmit] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const handleShuffle = () => {
    if (selectedSlots.length > 0 || shuffling) return;
    setShuffling(true);
    setTimeout(() => {
      setSpreadDeck(buildDeck());
      setShuffling(false);
    }, 420);
  };

  const handlePickCard = (index: number) => {
    if (submitting || completedRef.current) return;
    if (selectedSlots.length >= cardCount) return;
    const item = spreadDeck[index];
    if (!item || item.picked) return;

    const slotIdx = selectedSlots.length;
    const posLabel = positionLabels[slotIdx] || `카드 ${slotIdx + 1}`;

    setSpreadDeck((prev) => prev.map((c, idx) => (idx === index ? { ...c, picked: true } : c)));

    const newSlot: SpreadSlotCard = {
      card: item.card,
      isReversed: item.isReversed,
      flipped: false,
      positionLabel: posLabel,
    };

    const nextSlots = [...selectedSlots, newSlot];
    setSelectedSlots(nextSlots);

    // Trigger 3D flip shortly after entering the slot
    setTimeout(() => {
      setSelectedSlots((prev) =>
        prev.map((s, idx) => (idx === slotIdx ? { ...s, flipped: true } : s))
      );
    }, 90);
  };

  useEffect(() => {
    if (selectedSlots.length !== cardCount || completedRef.current) return;
    const allFlipped = selectedSlots.every((s) => s.flipped);
    if (!allFlipped) return;

    completedRef.current = true;
    setReadyToSubmit(true);

    const payload = selectedSlots.map((s) => ({
      ...s.card,
      isReversed: s.isReversed,
      positionLabel: s.positionLabel,
    }));

    const timer = setTimeout(() => {
      onCompleteRef.current(payload);
    }, 850);

    return () => clearTimeout(timer);
  }, [selectedSlots, cardCount]);

  const handleManualSubmit = () => {
    if (submitting || selectedSlots.length !== cardCount) return;
    onCompleteRef.current(
      selectedSlots.map((s) => ({
        ...s.card,
        isReversed: s.isReversed,
        positionLabel: s.positionLabel,
      }))
    );
  };

  // 한 줄에 카드가 너무 많으면 폰에서 카드 폭이 손가락보다 좁아지므로 폰은 13장, 넓은 화면은 26장씩 줄을 나눔
  // shortcut: 화면 폭은 처음 그릴 때만 확인함, 화면 회전에도 맞추려면 resize 감지 추가
  const perRow = typeof window !== 'undefined' && window.innerWidth < 640 ? 13 : 26;
  const rows = useMemo(() => {
    const rowCount = Math.ceil(spreadDeck.length / perRow);
    const chunkSize = Math.ceil(spreadDeck.length / rowCount);
    return Array.from({ length: rowCount }, (_, r) =>
      spreadDeck
        .slice(r * chunkSize, (r + 1) * chunkSize)
        .map((item, offset) => ({ item, idx: r * chunkSize + offset }))
    );
  }, [spreadDeck, perRow]);

  const remaining = cardCount - selectedSlots.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Selected Card Slots */}
      <div
        className="arcana-panel"
        style={{
          padding: '22px 18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f3dc93', fontSize: 14, fontWeight: 600 }}>
          <Sparkles size={16} />
          {remaining > 0 ? (
            <span>
              아래 펼쳐진 카드 중 <strong>{remaining}장</strong>을 마음 가는 대로 뽑아주세요 ({selectedSlots.length}/{cardCount})
            </span>
          ) : (
            <span>모든 카드가 선택되었습니다. 결과를 마스터에게 전달하고 있습니다...</span>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 18,
            width: '100%',
          }}
        >
          {Array.from({ length: cardCount }).map((_, idx) => {
            const slot = selectedSlots[idx];
            const label = positionLabels[idx] || `카드 ${idx + 1}`;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    color: slot ? '#f3dc93' : '#9c92bc',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {idx + 1}. {label}
                </div>

                {slot ? (
                  <div className="animate-card-enter">
                    <TarotCardView
                      card={slot.card}
                      isReversed={slot.isReversed}
                      flipped={slot.flipped}
                      size="md"
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 152,
                      height: 246,
                      borderRadius: 14,
                      border: '1.5px dashed rgba(212, 175, 55, 0.35)',
                      background: 'rgba(255, 255, 255, 0.02)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#7f73a3',
                      fontSize: 12,
                      gap: 6,
                    }}
                  >
                    <span className="font-display" style={{ fontSize: 20, color: 'rgba(212,175,55,0.45)' }}>
                      ✦
                    </span>
                    <span>{idx + 1}번째 카드</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {readyToSubmit && (
          <div style={{ marginTop: 6 }}>
            <button
              type="button"
              className="btn-gold"
              onClick={handleManualSubmit}
              disabled={submitting}
            >
              <Send size={15} />
              {submitting ? '결과 전달 중...' : '결과 바로 전달하기'}
            </button>
          </div>
        )}
      </div>

      {/* Spread Deck Table */}
      <div
        className={`arcana-panel ${shuffling ? 'is-shuffling' : ''}`}
        style={{
          padding: '22px 16px 28px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 18,
            padding: '0 6px',
          }}
        >
          <div style={{ fontSize: 13, color: '#b4a9d6' }}>
            카드를 클릭하면 슬롯으로 이동하며 앞면이 뒤집힙니다. ({spreadDeck.length}장 펼쳐짐)
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={handleShuffle}
            disabled={selectedSlots.length > 0 || shuffling}
            title={selectedSlots.length > 0 ? '카드를 뽑기 시작한 후에는 섞을 수 없습니다' : '카드 다시 섞기'}
          >
            <Shuffle size={14} />
            {shuffling ? '섞는 중...' : '카드 다시 섞기'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {rows.map((rowItems, rowIdx) => {
            const total = rowItems.length;
            return (
              <div
                key={rowIdx}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-end',
                  padding: '26px 14px 12px',
                  minHeight: 196,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                  {rowItems.map(({ item, idx }, posInRow) => {
                    const centerOffset = posInRow - (total - 1) / 2;
                    const angle = total <= 26 ? centerOffset * 1.65 : centerOffset * 0.9;
                    const lift = Math.abs(centerOffset) * (total <= 26 ? 1.2 : 0.65);

                    return (
                      <button
                        key={item.card.id}
                        type="button"
                        disabled={item.picked || remaining <= 0 || submitting}
                        onClick={() => handlePickCard(idx)}
                        className="spread-card-item"
                        aria-label={`타로 카드 ${idx + 1} 선택`}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          // 기본 겹침 간격을 쓰되, 줄이 화면보다 넓어지면 줄 폭(100%)에 딱 맞게 더 겹침 (카드 폭 100px)
                          marginLeft:
                            posInRow === 0
                              ? 0
                              : `min(${total <= 13 ? -40 : -54}px, calc((100% - 100px) / ${Math.max(1, total - 1)} - 100px))`,
                          cursor: item.picked || remaining <= 0 ? 'default' : 'pointer',
                          opacity: item.picked ? 0 : 1,
                          pointerEvents: item.picked ? 'none' : 'auto',
                          transform: `translateY(${lift}px) rotate(${angle}deg)`,
                          zIndex: posInRow + 1,
                          flexShrink: 0,
                        }}
                      >
                        <TarotCardView flipped={false} size="sm" />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
