// 고객 고민(선택) 반영 자체 점검. 실행:
// npx esbuild scripts/question-topics.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/qcheck.mjs && node node_modules/.cache/qcheck.mjs
import assert from 'node:assert';
import { generateRichInterpretation, generateComprehensiveSummary, getSensitiveQuestionLabel } from '../src/data/tarotInterpretations';
import { MAJOR_ARCANA } from '../src/data/tarotDeck';
import { getSectorById } from '../src/data/sectors';

const s = getSectorById('love');
const pos = s.positionsByCount[3];
const drawnCards = ([[6, false], [16, true], [19, false]] as const).map(([n, r], i) => ({ ...MAJOR_ARCANA[n], isReversed: r, positionLabel: pos[i] }));
const base = { customerName: '김지은', sector: 'love', sectorLabel: s.label, drawnCards, tone: 'story_warm' as const };
const Q = '3년 사귄 남자친구가 요즘 연락이 뜸해요. 헤어지자고 할까봐 불안해요.';

for (const length of ['full_story', 'kakao_lms', 'summary'] as const) {
  assert(!generateRichInterpretation({ ...base, length, question: '' }).includes('적어주신 고민'), `${length}: 고민 없으면 문장 없음`);
  const q = generateRichInterpretation({ ...base, length, question: Q });
  const lines = q.split('\n').filter((l) => l.startsWith('→ 적어주신 고민('));
  assert.equal(lines.length, 3, `${length}: 카드마다 고민 문장`);
  assert.equal(new Set(lines.map((l) => l.split(', ').slice(1).join(', '))).size, 3, `${length}: 반복 없음`);
  assert(q.includes('• 연락 문제:') && q.includes('• 이별에 대한 불안:'), `${length}: 총합해설에 고민 답`);
  assert(generateRichInterpretation({ ...base, length, question: '앞으로 어떻게 될까요' }).includes('적어주신 고민에 대한 답'), `${length}: 핵심어 없을 때 기본 답`);
}
// 금전 피해 고민엔 절약 조언 대신 증거·상담·신고 절차가 나와야 한다.
{
  const g = getSectorById('general');
  const gp = g.positionsByCount[5];
  // 실제 저장 데이터처럼 "힘 (Strength)" 형식 이름으로 조사 처리를 확인한다.
  const cards = ([[8, false], [17, false], [1, false], [3, true], [2, false]] as const).map(([n, r], i) => ({ ...MAJOR_ARCANA[n], nameKo: `${MAJOR_ARCANA[n].nameKo} (${MAJOR_ARCANA[n].nameEn})`, isReversed: r, positionLabel: gp[i] }));
  for (const question of ['애인이 돈을 갖고 도망갔어요', '남자친구한테 빌려준 돈을 안 갚고 잠적했어요', '로맨스 스캠 사기를 당했어요']) {
    const t = generateRichInterpretation({ customerName: '도룡뇽', sector: 'general', sectorLabel: g.label, drawnCards: cards, tone: 'story_warm', length: 'kakao_lms', question });
    assert(t.includes('법률구조공단(132)') && t.includes("'힘'과 '별'이 앞자리에") && t.includes('버텨낼'), `${question}: B안 답`);
    assert(!t.includes('→ 적어주신 고민(금전 피해·배신)'), `${question}: 민감 고민은 카드별 줄 없음`);
    assert.equal(getSensitiveQuestionLabel(question), '금전 피해·배신', `${question}: 검수 대상`);
    for (const length of ['full_story', 'kakao_lms', 'summary'] as const) {
      const v = generateRichInterpretation({ customerName: '도룡뇽', sector: 'general', sectorLabel: g.label, drawnCards: cards, tone: 'story_warm', length, question });
      assert(!/지금부터 이렇게 움직여|지금 가장 추천하는 행동|오늘 기억하실 한 마디/.test(v), `${question} ${length}: 일반 행동 조언 없음`);
    }
    assert(!t.includes('한 달 지출') && !t.includes('• 금전·투자') && !t.includes('• 연락 문제'), `${question}: 절약 조언 없음`);
  }
}
assert.equal(getSensitiveQuestionLabel(Q), null, '일반 고민은 검수 대상 아님');
assert(generateComprehensiveSummary({ ...base, question: Q }).includes('적어주신 고민에 대한 답'), '총합해설 추가 버튼에도 반영');
console.log('question-topics check OK');
