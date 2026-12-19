export interface SectorInfo {
  id: 'love' | 'wealth' | 'study' | 'career' | 'relationship' | 'general';
  label: string;
  subtitle: string;
  desc: string;
  accent: string;
  positionsByCount: Record<number, string[]>;
}

export const SECTORS: SectorInfo[] = [
  {
    id: 'love',
    label: '연애운',
    subtitle: 'Love & Romance',
    desc: '짝사랑, 연인의 속마음, 재회, 다가올 인연의 흐름',
    accent: '#f472b6',
    positionsByCount: {
      1: ['지금 사랑의 핵심 메시지'],
      3: ['현재의 감정과 상황', '상대방의 마음 / 변수', '앞으로의 연애 흐름'],
      5: ['나의 현재 마음', '상대방의 입장', '관계의 장애물', '핵심 조언', '다가올 결실'],
    },
  },
  {
    id: 'wealth',
    label: '재물운',
    subtitle: 'Wealth & Fortune',
    desc: '금전 흐름, 수입과 지출, 투자·사업의 방향성',
    accent: '#fbbf24',
    positionsByCount: {
      1: ['재물 흐름의 핵심'],
      3: ['현재 재정 상태', '기회 또는 주의 요소', '재물운의 전망'],
      5: ['현재 자산 에너지', '수입의 기회', '지출/리스크 주의', '마스터의 조언', '장기적 재물 흐름'],
    },
  },
  {
    id: 'study',
    label: '학업·시험운',
    subtitle: 'Study & Exams',
    desc: '시험 합격, 집중력, 자격증, 진학과 성취의 흐름',
    accent: '#60a5fa',
    positionsByCount: {
      1: ['학업 성취의 열쇠'],
      3: ['현재 준비 상태', '보완할 점 / 변수', '시험·학업 결과 흐름'],
      5: ['현재 학습 에너지', '강점과 무기', '방해 요인', '집중해야 할 전략', '목표 달성 흐름'],
    },
  },
  {
    id: 'career',
    label: '직장·진로',
    subtitle: 'Career & Path',
    desc: '취업, 이직, 승진, 프로젝트 성과와 커리어 방향',
    accent: '#34d399',
    positionsByCount: {
      1: ['커리어의 핵심 방향'],
      3: ['현재 직무 상황', '숨은 기회와 장애', '앞으로의 커리어 변화'],
      5: ['현재 커리어 위치', '외부 환경과 평가', '주의해야 할 요소', '선택의 조언', '향후 3개월 흐름'],
    },
  },
  {
    id: 'relationship',
    label: '대인관계',
    subtitle: 'Connections',
    desc: '가족, 친구, 동료 등 주변 사람들과의 조화와 갈등 해소',
    accent: '#a78bfa',
    positionsByCount: {
      1: ['관계의 핵심 에너지'],
      3: ['현재 관계의 모습', '갈등 또는 오해의 원인', '관계 개선의 방향'],
      5: ['나의 태도', '상대의 시선', '숨겨진 감정', '대화와 조화의 열쇠', '앞으로의 관계'],
    },
  },
  {
    id: 'general',
    label: '종합운',
    subtitle: 'Overall Destiny',
    desc: '지금 내 삶 전체를 관통하는 운명의 흐름과 조언',
    accent: '#d4af37',
    positionsByCount: {
      1: ['오늘의 운명 카드'],
      3: ['과거의 영향', '현재의 중심', '다가올 미래'],
      5: ['현재 에너지', '내면의 과제', '외부의 기회', '핵심 조언', '다가오는 결과'],
    },
  },
];

export function getSectorById(id: string): SectorInfo {
  return SECTORS.find((s) => s.id === id) || SECTORS[5];
}
