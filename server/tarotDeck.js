// Complete 78-card Tarot Deck metadata for server validation & admin cheat-sheet
export const MAJOR_ARCANA = [
  { id: 'major-0', number: 0, arcana: 'major', suit: null, nameKo: '바보 (The Fool)', nameEn: 'The Fool', uprightKeywords: '새로운 시작, 순수함, 모험, 자유, 무한한 가능성', reversedKeywords: '무모함, 망설임, 경솔한 선택, 준비 부족' },
  { id: 'major-1', number: 1, arcana: 'major', suit: null, nameKo: '마법사 (The Magician)', nameEn: 'The Magician', uprightKeywords: '창조력, 실행력, 의지, 재능 발휘, 기회 포착', reversedKeywords: '속임수, 자신감 부족, 미숙함, 에너지 분산' },
  { id: 'major-2', number: 2, arcana: 'major', suit: null, nameKo: '여사제 (The High Priestess)', nameEn: 'The High Priestess', uprightKeywords: '직관, 내면의 지혜, 신비, 비밀, 침착한 통찰', reversedKeywords: '혼란, 비밀 누설, 직관 무시, 표면적 판단' },
  { id: 'major-3', number: 3, arcana: 'major', suit: null, nameKo: '여황제 (The Empress)', nameEn: 'The Empress', uprightKeywords: '풍요, 모성애, 창조, 아름다움, 결실과 성장', reversedKeywords: '과잉 보호, 정체, 의존성, 공허함' },
  { id: 'major-4', number: 4, arcana: 'major', suit: null, nameKo: '황제 (The Emperor)', nameEn: 'The Emperor', uprightKeywords: '권위, 안정, 리더십, 구조화, 책임감', reversedKeywords: '고집, 권위주의, 통제 상실, 유연성 부족' },
  { id: 'major-5', number: 5, arcana: 'major', suit: null, nameKo: '교황 (The Hierophant)', nameEn: 'The Hierophant', uprightKeywords: '전통, 조언자, 배움, 신뢰, 도덕적 기준', reversedKeywords: '형식주의, 편견, 새로운 방식 필요, 반항' },
  { id: 'major-6', number: 6, arcana: 'major', suit: null, nameKo: '연인 (The Lovers)', nameEn: 'The Lovers', uprightKeywords: '사랑, 조화, 가치관 일치, 중요한 선택, 끌림', reversedKeywords: '갈등, 불균형, 우유부단, 잘못된 선택' },
  { id: 'major-7', number: 7, arcana: 'major', suit: null, nameKo: '전차 (The Chariot)', nameEn: 'The Chariot', uprightKeywords: '승리, 추진력, 의지력, 빠른 진전, 극복', reversedKeywords: '방향 상실, 조급함, 통제 불능, 좌절' },
  { id: 'major-8', number: 8, arcana: 'major', suit: null, nameKo: '힘 (Strength)', nameEn: 'Strength', uprightKeywords: '내면의 용기, 온화한 통제, 인내, 회복탄력성', reversedKeywords: '자기 의심, 나약함, 감정 폭발, 탈진' },
  { id: 'major-9', number: 9, arcana: 'major', suit: null, nameKo: '은둔자 (The Hermit)', nameEn: 'The Hermit', uprightKeywords: '성찰, 고독한 탐구, 내면의 빛, 신중함', reversedKeywords: '고립, 외로움, 회피, 지나친 폐쇄성' },
  { id: 'major-10', number: 10, arcana: 'major', suit: null, nameKo: '운명의 수레바퀴 (Wheel of Fortune)', nameEn: 'Wheel of Fortune', uprightKeywords: '전환점, 행운, 운명의 흐름, 순환, 기회', reversedKeywords: '예상치 못한 변화, 지연, 저항, 불운의 주기' },
  { id: 'major-11', number: 11, arcana: 'major', suit: null, nameKo: '정의 (Justice)', nameEn: 'Justice', uprightKeywords: '공정함, 균형, 진실, 계약, 인과응보', reversedKeywords: '불공평, 편향, 회피, 책임 전가' },
  { id: 'major-12', number: 12, arcana: 'major', suit: null, nameKo: '매달린 사람 (The Hanged Man)', nameEn: 'The Hanged Man', uprightKeywords: '관점 전환, 자발적 멈춤, 깨달음, 인내', reversedKeywords: '헛된 희생, 정체, 고집, 결단 지연' },
  { id: 'major-13', number: 13, arcana: 'major', suit: null, nameKo: '죽음 (Death)', nameEn: 'Death', uprightKeywords: '끝과 새로운 시작, 근본적 변화, 탈피, 정리', reversedKeywords: '변화에 대한 두려움, 집착, 미련, 정체' },
  { id: 'major-14', number: 14, arcana: 'major', suit: null, nameKo: '절제 (Temperance)', nameEn: 'Temperance', uprightKeywords: '조화, 중용, 치유, 인내, 균형 잡힌 통합', reversedKeywords: '극단, 불균형, 조급함, 부조화' },
  { id: 'major-15', number: 15, arcana: 'major', suit: null, nameKo: '악마 (The Devil)', nameEn: 'The Devil', uprightKeywords: '유혹, 집착, 강렬한 욕망, 속박, 물질주의', reversedKeywords: '해방, 깨달음, 집착에서 벗어남, 통제 회복' },
  { id: 'major-16', number: 16, arcana: 'major', suit: null, nameKo: '탑 (The Tower)', nameEn: 'The Tower', uprightKeywords: '급격한 변화, 깨달음, 낡은 구조 붕괴, 진실 폭로', reversedKeywords: '충격 완화, 변화 회피, 내적 붕괴, 지연된 위기' },
  { id: 'major-17', number: 17, arcana: 'major', suit: null, nameKo: '별 (The Star)', nameEn: 'The Star', uprightKeywords: '희망, 영감, 치유, 평온, 밝은 미래', reversedKeywords: '실망, 믿음 상실, 무기력, 방향 상실' },
  { id: 'major-18', number: 18, arcana: 'major', suit: null, nameKo: '달 (The Moon)', nameEn: 'The Moon', uprightKeywords: '무의식, 꿈, 직관, 모호함, 숨겨진 진실', reversedKeywords: '혼란 해소, 진실 드러남, 불안 극복' },
  { id: 'major-19', number: 19, arcana: 'major', suit: null, nameKo: '태양 (The Sun)', nameEn: 'The Sun', uprightKeywords: '성공, 기쁨, 활력, 명확함, 축복', reversedKeywords: '일시적 침체, 과신, 지연된 성취' },
  { id: 'major-20', number: 20, arcana: 'major', suit: null, nameKo: '심판 (Judgement)', nameEn: 'Judgement', uprightKeywords: '부활, 소명, 중요한 결산, 용서, 각성', reversedKeywords: '자기 비판, 후회, 결정 회피, 두려움' },
  { id: 'major-21', number: 21, arcana: 'major', suit: null, nameKo: '세계 (The World)', nameEn: 'The World', uprightKeywords: '완성, 성취, 통합, 새로운 단계로의 도약', reversedKeywords: '미완성, 마무리 부족, 지연된 달성' },
];

const SUITS = [
  {
    key: 'wands',
    nameKo: '완드',
    nameEn: 'Wands',
    theme: '열정·추진·창조',
  },
  {
    key: 'cups',
    nameKo: '컵',
    nameEn: 'Cups',
    theme: '감정·사랑·관계',
  },
  {
    key: 'swords',
    nameKo: '소드',
    nameEn: 'Swords',
    theme: '이성·결단·갈등',
  },
  {
    key: 'pentacles',
    nameKo: '펜타클',
    nameEn: 'Pentacles',
    theme: '재물·현실·결실',
  },
];

const RANKS = [
  { rank: 1, labelKo: '에이스', labelEn: 'Ace', up: '새로운 에너지의 시작, 순수한 기회', rev: '지연된 출발, 에너지 막힘' },
  { rank: 2, labelKo: '2', labelEn: 'Two', up: '균형, 선택, 파트너십, 계획', rev: '우유부단, 불균형, 갈등' },
  { rank: 3, labelKo: '3', labelEn: 'Three', up: '성장, 협력, 초기 성과, 확장', rev: '협업 난항, 지연, 계획 수정' },
  { rank: 4, labelKo: '4', labelEn: 'Four', up: '안정, 휴식, 기반 다지기', rev: '정체, 권태, 과도한 집착' },
  { rank: 5, labelKo: '5', labelEn: 'Five', up: '변화, 도전, 경쟁, 갈등 극복', rev: '갈등 회피, 긴장 완화, 내적 소모' },
  { rank: 6, labelKo: '6', labelEn: 'Six', up: '조화, 승리, 인정, 순조로운 흐름', rev: '자만, 일방적 희생, 지연된 보상' },
  { rank: 7, labelKo: '7', labelEn: 'Seven', up: '신중한 평가, 인내, 방어, 탐구', rev: '포기, 산만함, 과도한 방어' },
  { rank: 8, labelKo: '8', labelEn: 'Eight', up: '빠른 전개, 숙련, 집중, 이동', rev: '성급함, 정체, 방향 수정 필요' },
  { rank: 9, labelKo: '9', labelEn: 'Nine', up: '결실 임박, 내면의 단단함, 만족', rev: '피로감, 경계심, 과욕 주의' },
  { rank: 10, labelKo: '10', labelEn: 'Ten', up: '완성, 정점, 책임의 결산', rev: '부담 과중, 내려놓음 필요' },
  { rank: 11, labelKo: '시종', labelEn: 'Page', up: '호기심, 새로운 소식, 배움의 자세', rev: '미성숙함, 변덕, 소식 지연' },
  { rank: 12, labelKo: '기사', labelEn: 'Knight', up: '적극적 행동, 추진, 목표를 향한 돌진', rev: '성급함, 무모함, 방향 상실' },
  { rank: 13, labelKo: '여왕', labelEn: 'Queen', up: '성숙한 포용, 직관적 지혜, 안정감', rev: '감정 기복, 과보호, 불안정' },
  { rank: 14, labelKo: '왕', labelEn: 'King', up: '숙련된 리더십, 권위, 완성된 통제력', rev: '독단, 융통성 부족, 무기력' },
];

export const MINOR_ARCANA = SUITS.flatMap((suit) =>
  RANKS.map((r) => ({
    id: `${suit.key}-${r.rank}`,
    number: r.rank,
    arcana: 'minor',
    suit: suit.key,
    nameKo: `${suit.nameKo} ${r.labelKo} (${r.labelEn} of ${suit.nameEn})`,
    nameEn: `${r.labelEn} of ${suit.nameEn}`,
    uprightKeywords: `${suit.theme} · ${r.up}`,
    reversedKeywords: `${suit.theme} · ${r.rev}`,
  }))
);

export const FULL_DECK = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export function getDeckByScope(scope) {
  return scope === 'full' ? FULL_DECK : MAJOR_ARCANA;
}

export function findCardById(cardId) {
  return FULL_DECK.find((c) => c.id === cardId) || null;
}

export const SECTORS = {
  love: { id: 'love', label: '연애운', desc: '짝사랑, 연인 관계, 재회, 인연의 흐름' },
  wealth: { id: 'wealth', label: '재물운', desc: '금전 흐름, 투자, 수입, 재정 관리' },
  study: { id: 'study', label: '학업·시험운', desc: '합격, 집중력, 자격증, 성적과 진학' },
  career: { id: 'career', label: '직장·진로', desc: '취업, 이직, 승진, 사업과 적성' },
  relationship: { id: 'relationship', label: '대인관계', desc: '가족, 친구, 직장 동료와의 관계' },
  general: { id: 'general', label: '종합운', desc: '전반적인 운의 흐름과 핵심 조언' },
};
