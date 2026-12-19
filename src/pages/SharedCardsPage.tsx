import React, { useEffect, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { DrawnCard } from '../data/tarotDeck';
import { TarotCardView } from '../components/TarotCardView';

interface SharedReadingData {
  shareId: string;
  customerName: string;
  sector: string;
  sectorLabel: string;
  drawnCards: DrawnCard[];
  createdAt: string;
}

export const SharedCardsPage: React.FC<{ shareId: string; onGoHome: () => void }> = ({ shareId, onGoHome }) => {
  const [data, setData] = useState<SharedReadingData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/shared/${encodeURIComponent(shareId)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || '불러올 수 없습니다.');
        setData(json);
      })
      .catch((err) => setError(err.message));
  }, [shareId]);

  return (
    <div style={{ minHeight: '100vh', padding: '32px 18px', maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <button type="button" className="btn-ghost" onClick={onGoHome}>
          <ArrowLeft size={14} />
          홈으로 돌아가기
        </button>
      </div>

      {error ? (
        <div className="arcana-panel" style={{ padding: 32, textAlign: 'center', color: '#fecaca' }}>
          {error}
        </div>
      ) : !data ? (
        <div className="arcana-panel" style={{ padding: 32, textAlign: 'center', color: '#b4a9d6' }}>
          카드 기록을 불러오는 중입니다...
        </div>
      ) : (
        <div className="arcana-panel" style={{ padding: '34px 24px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#d4af37', marginBottom: 8 }}>
            <Sparkles size={14} />
            루미나 타로 · 공유된 타로 카드
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: 24, color: '#fff8e1' }}>
            {data.customerName}님이 뽑은 {data.sectorLabel} 카드
          </h1>
          <p style={{ margin: '0 0 28px', fontSize: 12, color: '#9c92bc' }}>
            선택 일시: {new Date(data.createdAt).toLocaleString('ko-KR')} · 해석본은 타로 마스터가 개별 발송합니다.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
            {data.drawnCards.map((card, idx) => (
              <div key={card.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#f3dc93' }}>
                  {idx + 1}. {card.positionLabel}
                </div>
                <TarotCardView card={card} isReversed={card.isReversed} flipped={true} size="md" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
