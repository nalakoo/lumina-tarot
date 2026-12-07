import React, { useState } from 'react';
import { ArrowLeft, RotateCw, Sparkles } from 'lucide-react';
import { MAJOR_ARCANA, MINOR_ARCANA } from '../data/tarotDeck';
import { TarotCardView } from '../components/TarotCardView';

const GENERATED_IDS = new Set([
  ...Array.from({ length: 22 }, (_, i) => `major-${i}`),
  ...['wands', 'cups', 'swords', 'pentacles'].flatMap((suit) =>
    Array.from({ length: 14 }, (_, i) => `${suit}-${i + 1}`)
  ),
]);

export const GalleryPage: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  const [scope, setScope] = useState<'major' | 'minor'>('major');
  const [showBack, setShowBack] = useState(false);
  const [reversedMode, setReversedMode] = useState(false);

  const cards = scope === 'major' ? MAJOR_ARCANA : MINOR_ARCANA;

  return (
    <div style={{ minHeight: '100vh', padding: '24px 18px 64px', maxWidth: 1280, margin: '0 auto' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn-ghost" onClick={onGoHome}>
            <ArrowLeft size={14} />
            홈으로
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#d4af37' }}>
              <Sparkles size={13} />
              루미나 타로 · 전체 카드 도감
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: 22, color: '#fff8e1' }}>
              전체 카드 일러스트 미리보기 ({scope === 'major' ? '메이저 아르카나 22장' : '마이너 아르카나 56장'})
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={scope === 'major' ? 'btn-gold' : 'btn-ghost'}
            onClick={() => setScope('major')}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            메이저 22장
          </button>
          <button
            type="button"
            className={scope === 'minor' ? 'btn-gold' : 'btn-ghost'}
            onClick={() => setScope('minor')}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            마이너 56장
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowBack((v) => !v)}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            <RotateCw size={14} />
            {showBack ? '앞면 보기' : '뒷면 보기'}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setReversedMode((v) => !v)}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            {reversedMode ? '정방향으로 보기' : '역방향으로 보기'}
          </button>
        </div>
      </header>

      {/* Card Back + Brand Logo Showcase */}
      {scope === 'major' && (
        <section
          className="arcana-panel"
          style={{
            padding: '18px 20px',
            marginBottom: 22,
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src="/brand/lumina-logo.jpg"
              alt="루미나 타로 로고"
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                border: '1.5px solid rgba(212,175,55,0.65)',
              }}
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff8e1' }}>루미나 타로 전용 로고 & 카드 뒷면</div>
              <div style={{ fontSize: 12, color: '#b4a9d6', marginTop: 4 }}>
                전체 78장 (메이저 22장 + 마이너 56장) 통일 일러스트 적용 완료
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <TarotCardView flipped={false} size="sm" />
            <div style={{ fontSize: 12, color: '#b4a9d6' }}>카드 뒷면 디자인</div>
          </div>
        </section>
      )}

      {/* Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
          gap: 20,
        }}
      >
        {cards.map((card) => {
          const isAi = GENERATED_IDS.has(card.id);
          return (
            <div
              key={card.id}
              className="arcana-panel"
              style={{
                padding: '14px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div style={{ flexShrink: 0 }}>
                <TarotCardView
                  card={card}
                  flipped={!showBack}
                  isReversed={reversedMode}
                  size="md"
                />
              </div>
              <div style={{ textAlign: 'center', width: '100%' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff8e1' }}>
                  {card.arcana === 'major' ? `${card.number}. ` : ''}
                  {card.nameKo}
                </div>
                <div style={{ fontSize: 11, color: '#9c92bc', marginTop: 2 }}>
                  {isAi ? (card.arcana === 'major' ? '메이저 덱 일러스트 (.jpg)' : '마이너 덱 일러스트 (.jpg)') : '벡터 일러스트'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
