/**
 * 学力調査CBT 問題レイアウト / 解答欄レイアウト
 * 出典: Notion「問題文レイアウト」「解答欄レイアウト」DB（テスパ準拠）
 */

import type { Subject } from '../types'

export type Orientation = '横書き' | '縦書き'

export interface ProblemLayout {
  no: number
  name: string
  subjects: string[] // 主な使用教科
  orientation: Orientation
  /** 図版を載せられる位置の数 (0 = なし / 1 / 2) */
  figureCount: number
  /** 動画を埋め込める */
  videoAllowed: boolean
  /** 音声ファイルを使える */
  audioAllowed: boolean
}

export interface AnswerLayout {
  no: number
  name: string
  subjects: string[] // 主な使用教科
  questionStyles: string[] // 出題形式
  answerStyles: string[] // 解答形式
  isVertical: boolean // 縦書き用 (名称が「縦＿」または「縦_」)
  /** 選択肢の最大数 (0 = 選択肢なし) */
  choiceMax: number
  /** D&D 枠の最大数 (0 = D&D ではない) */
  frameMax: number
  /** 解答欄テキスト数。1 = 1つの正解 / D&D系は枠ごとに正解 */
  answerKind: 'single' | 'multi-frame' | 'text-input'
}

export const PROBLEM_LAYOUTS: ProblemLayout[] = [
  { no: 1, name: '図版横長', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: false },
  { no: 2, name: '図版正方形上', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: false },
  { no: 3, name: '図版正方形下', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: false },
  { no: 4, name: '図版縦スクロール', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: false },
  { no: 5, name: '図版横スクロール', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: false },
  { no: 6, name: '図版横長音声', subjects: ['国語', '英語'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: true },
  { no: 7, name: '図版正方形上音声', subjects: ['国語', '英語'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: true },
  { no: 8, name: '図版正方形下音声', subjects: ['国語', '英語'], orientation: '横書き', figureCount: 1, videoAllowed: true, audioAllowed: true },
  { no: 11, name: '図版文中', subjects: ['国語'], orientation: '縦書き', figureCount: 2, videoAllowed: false, audioAllowed: false },
  { no: 12, name: '図版文中音声', subjects: ['国語'], orientation: '縦書き', figureCount: 2, videoAllowed: false, audioAllowed: true },
  { no: 13, name: '図版文中（図版横幅可変）', subjects: ['国語'], orientation: '縦書き', figureCount: 2, videoAllowed: false, audioAllowed: false },
  { no: 30, name: '長文図版正方形', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: false, audioAllowed: false },
  { no: 31, name: '長文図版横長', subjects: ['全教科'], orientation: '横書き', figureCount: 1, videoAllowed: false, audioAllowed: false },
  { no: 32, name: '動画', subjects: ['全教科'], orientation: '横書き', figureCount: 0, videoAllowed: true, audioAllowed: false },
]

// テスパ準拠の上限値
export const ANSWER_LAYOUTS: AnswerLayout[] = [
  { no: 1, name: '単一選択(テキスト)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['単一選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 2, name: '単一選択(図版横長)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['単一選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 3, name: '単一選択(図版正方形)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['単一選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 4, name: '縦＿単一選択(テキスト)', subjects: ['国語'], questionStyles: ['選択形式'], answerStyles: ['単一選択'], isVertical: true, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 5, name: '縦＿単一選択(図版縦長)', subjects: ['国語'], questionStyles: ['選択形式'], answerStyles: ['単一選択'], isVertical: true, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 11, name: '複数選択(テキスト)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['複数選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 12, name: '複数選択(図版横長)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['複数選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 13, name: '複数選択(図版正方形)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['複数選択'], isVertical: false, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 14, name: '縦＿複数選択(テキスト)', subjects: ['国語'], questionStyles: ['選択形式'], answerStyles: ['複数選択'], isVertical: true, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 15, name: '縦＿複数選択(図版縦長)', subjects: ['国語'], questionStyles: ['選択形式'], answerStyles: ['複数選択'], isVertical: true, choiceMax: 6, frameMax: 0, answerKind: 'single' },
  { no: 21, name: '直接入力(日本語)', subjects: ['全教科'], questionStyles: ['短答式', '記述式'], answerStyles: ['直接入力', 'キーボード'], isVertical: false, choiceMax: 0, frameMax: 0, answerKind: 'text-input' },
  { no: 22, name: '直接入力(英語)', subjects: ['全教科'], questionStyles: ['短答式'], answerStyles: ['キーボード'], isVertical: false, choiceMax: 0, frameMax: 0, answerKind: 'text-input' },
  { no: 23, name: '直接入力(数式)', subjects: ['全教科'], questionStyles: ['記述式'], answerStyles: ['直接入力', 'キーボード'], isVertical: false, choiceMax: 0, frameMax: 0, answerKind: 'text-input' },
  { no: 25, name: '縦＿直接入力(日本語)', subjects: ['国語'], questionStyles: ['記述式'], answerStyles: ['直接入力', 'キーボード'], isVertical: true, choiceMax: 0, frameMax: 0, answerKind: 'text-input' },
  { no: 31, name: 'D＆D(テキスト)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['分類'], isVertical: false, choiceMax: 6, frameMax: 2, answerKind: 'multi-frame' },
  { no: 32, name: 'D＆D(図版横長)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['分類'], isVertical: false, choiceMax: 6, frameMax: 2, answerKind: 'multi-frame' },
  { no: 33, name: 'D＆D(図版正方形)', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['分類'], isVertical: false, choiceMax: 6, frameMax: 4, answerKind: 'multi-frame' },
  { no: 34, name: '並び替え縦', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['並び替え（D&D）'], isVertical: false, choiceMax: 8, frameMax: 5, answerKind: 'multi-frame' },
  { no: 35, name: '縦_D＆D(テキスト)', subjects: ['国語'], questionStyles: ['選択形式'], answerStyles: ['分類'], isVertical: true, choiceMax: 6, frameMax: 2, answerKind: 'multi-frame' },
  { no: 41, name: '並び替え横', subjects: ['全教科'], questionStyles: ['選択形式'], answerStyles: ['並び替え（D&D）'], isVertical: false, choiceMax: 6, frameMax: 6, answerKind: 'multi-frame' },
]

const subjectMatches = (layoutSubjects: string[], surveySubject: Subject | null): boolean => {
  if (layoutSubjects.includes('全教科')) return true
  if (!surveySubject) return true
  // 算数・数学 / 社会 / 理科 は specific entry が無いので「全教科」のみ通る
  return layoutSubjects.includes(surveySubject)
}

export const availableProblemLayouts = (
  subject: Subject | null,
): ProblemLayout[] =>
  PROBLEM_LAYOUTS.filter((l) => subjectMatches(l.subjects, subject))

export const availableAnswerLayouts = (
  subject: Subject | null,
  problemLayoutName: string | null,
): AnswerLayout[] => {
  const orientation = PROBLEM_LAYOUTS.find(
    (l) => l.name === problemLayoutName,
  )?.orientation
  return ANSWER_LAYOUTS.filter((l) => {
    if (!subjectMatches(l.subjects, subject)) return false
    if (!orientation) return true
    return orientation === '縦書き' ? l.isVertical : !l.isVertical
  })
}

export const findProblemLayout = (name: string | null): ProblemLayout | null =>
  PROBLEM_LAYOUTS.find((l) => l.name === name) ?? null

export const findAnswerLayout = (name: string | null): AnswerLayout | null =>
  ANSWER_LAYOUTS.find((l) => l.name === name) ?? null

export interface FieldLimits {
  choiceMax: number // 選択肢 1〜N まで活性 (N=0 なら全非活性)
  frameMax: number // 枠/枠の正解 1〜N まで活性 (N=0 なら全非活性)
  answerKind: 'single' | 'multi-frame' | 'text-input' | null
  figureCount: number // 0/1/2
  videoAllowed: boolean
  audioAllowed: boolean
  /** 順不同フラグが意味を持つ (複数選択系の解答パターン) */
  unorderedFlagApplicable: boolean
}

/** 選択中のレイアウトから入力フィールドの活性範囲を計算 */
export const computeFieldLimits = (
  problemLayoutName: string | null,
  answerLayoutName: string | null,
): FieldLimits => {
  const p = findProblemLayout(problemLayoutName)
  const a = findAnswerLayout(answerLayoutName)
  return {
    choiceMax: a?.choiceMax ?? 0,
    frameMax: a?.frameMax ?? 0,
    answerKind: a?.answerKind ?? null,
    figureCount: p?.figureCount ?? 1,
    videoAllowed: p?.videoAllowed ?? true,
    audioAllowed: p?.audioAllowed ?? true,
    unorderedFlagApplicable: a?.answerStyles.includes('複数選択') ?? false,
  }
}
