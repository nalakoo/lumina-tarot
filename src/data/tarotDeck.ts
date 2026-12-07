export interface TarotCardDef {
  id: string;
  number: number;
  arcana: 'major' | 'minor';
  suit: 'wands' | 'cups' | 'swords' | 'pentacles' | null;
  nameKo: string;
  nameEn: string;
  roman?: string;
}

export interface DrawnCard extends TarotCardDef {
  isReversed: boolean;
  positionLabel: string;
  uprightKeywords?: string;
  reversedKeywords?: string;
}

const ROMANS = [
  '0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI',
];

export const MAJOR_ARCANA: TarotCardDef[] = [
  { id: 'major-0', number: 0, arcana: 'major', suit: null, nameKo: '바보', nameEn: 'The Fool', roman: ROMANS[0] },
  { id: 'major-1', number: 1, arcana: 'major', suit: null, nameKo: '마법사', nameEn: 'The Magician', roman: ROMANS[1] },
  { id: 'major-2', number: 2, arcana: 'major', suit: null, nameKo: '여사제', nameEn: 'The High Priestess', roman: ROMANS[2] },
  { id: 'major-3', number: 3, arcana: 'major', suit: null, nameKo: '여황제', nameEn: 'The Empress', roman: ROMANS[3] },
  { id: 'major-4', number: 4, arcana: 'major', suit: null, nameKo: '황제', nameEn: 'The Emperor', roman: ROMANS[4] },
  { id: 'major-5', number: 5, arcana: 'major', suit: null, nameKo: '교황', nameEn: 'The Hierophant', roman: ROMANS[5] },
  { id: 'major-6', number: 6, arcana: 'major', suit: null, nameKo: '연인', nameEn: 'The Lovers', roman: ROMANS[6] },
  { id: 'major-7', number: 7, arcana: 'major', suit: null, nameKo: '전차', nameEn: 'The Chariot', roman: ROMANS[7] },
  { id: 'major-8', number: 8, arcana: 'major', suit: null, nameKo: '힘', nameEn: 'Strength', roman: ROMANS[8] },
  { id: 'major-9', number: 9, arcana: 'major', suit: null, nameKo: '은둔자', nameEn: 'The Hermit', roman: ROMANS[9] },
  { id: 'major-10', number: 10, arcana: 'major', suit: null, nameKo: '운명의 수레바퀴', nameEn: 'Wheel of Fortune', roman: ROMANS[10] },
  { id: 'major-11', number: 11, arcana: 'major', suit: null, nameKo: '정의', nameEn: 'Justice', roman: ROMANS[11] },
  { id: 'major-12', number: 12, arcana: 'major', suit: null, nameKo: '매달린 사람', nameEn: 'The Hanged Man', roman: ROMANS[12] },
  { id: 'major-13', number: 13, arcana: 'major', suit: null, nameKo: '죽음', nameEn: 'Death', roman: ROMANS[13] },
  { id: 'major-14', number: 14, arcana: 'major', suit: null, nameKo: '절제', nameEn: 'Temperance', roman: ROMANS[14] },
  { id: 'major-15', number: 15, arcana: 'major', suit: null, nameKo: '악마', nameEn: 'The Devil', roman: ROMANS[15] },
  { id: 'major-16', number: 16, arcana: 'major', suit: null, nameKo: '탑', nameEn: 'The Tower', roman: ROMANS[16] },
  { id: 'major-17', number: 17, arcana: 'major', suit: null, nameKo: '별', nameEn: 'The Star', roman: ROMANS[17] },
  { id: 'major-18', number: 18, arcana: 'major', suit: null, nameKo: '달', nameEn: 'The Moon', roman: ROMANS[18] },
  { id: 'major-19', number: 19, arcana: 'major', suit: null, nameKo: '태양', nameEn: 'The Sun', roman: ROMANS[19] },
  { id: 'major-20', number: 20, arcana: 'major', suit: null, nameKo: '심판', nameEn: 'Judgement', roman: ROMANS[20] },
  { id: 'major-21', number: 21, arcana: 'major', suit: null, nameKo: '세계', nameEn: 'The World', roman: ROMANS[21] },
];

const SUIT_META: Array<{ key: 'wands' | 'cups' | 'swords' | 'pentacles'; nameKo: string; nameEn: string }> = [
  { key: 'wands', nameKo: '완드', nameEn: 'Wands' },
  { key: 'cups', nameKo: '컵', nameEn: 'Cups' },
  { key: 'swords', nameKo: '소드', nameEn: 'Swords' },
  { key: 'pentacles', nameKo: '펜타클', nameEn: 'Pentacles' },
];

const RANK_LABELS: Array<{ rank: number; ko: string; en: string }> = [
  { rank: 1, ko: '에이스', en: 'Ace' },
  { rank: 2, ko: '2', en: 'Two' },
  { rank: 3, ko: '3', en: 'Three' },
  { rank: 4, ko: '4', en: 'Four' },
  { rank: 5, ko: '5', en: 'Five' },
  { rank: 6, ko: '6', en: 'Six' },
  { rank: 7, ko: '7', en: 'Seven' },
  { rank: 8, ko: '8', en: 'Eight' },
  { rank: 9, ko: '9', en: 'Nine' },
  { rank: 10, ko: '10', en: 'Ten' },
  { rank: 11, ko: '시종', en: 'Page' },
  { rank: 12, ko: '기사', en: 'Knight' },
  { rank: 13, ko: '여왕', en: 'Queen' },
  { rank: 14, ko: '왕', en: 'King' },
];

export const MINOR_ARCANA: TarotCardDef[] = SUIT_META.flatMap((s) =>
  RANK_LABELS.map((r) => ({
    id: `${s.key}-${r.rank}`,
    number: r.rank,
    arcana: 'minor' as const,
    suit: s.key,
    nameKo: `${s.nameKo} ${r.ko}`,
    nameEn: `${r.en} of ${s.nameEn}`,
    roman: r.rank <= 10 ? String(r.rank) : r.en.slice(0, 1).toUpperCase(),
  }))
);

export const FULL_DECK: TarotCardDef[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export function getDeckForScope(scope: string): TarotCardDef[] {
  return scope === 'full' ? FULL_DECK : MAJOR_ARCANA;
}
