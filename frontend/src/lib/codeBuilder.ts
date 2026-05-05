import type { SchoolKind, Subject, TestKind } from '../types'

export interface CodeSource {
  schoolYear: number | null
  semester: number | null // 1 or 3
  testKind: TestKind | null
  schoolKind: SchoolKind | null
  grade: number | null // 1-6 / 1-3
  subject: Subject | null
  displayOrder?: number | null // 調査ID 8-9桁: テスト種別内の表示順 01-99
}

export const SUBJECT_CODE: Record<Subject, string> = {
  国語: '10',
  '算数・数学': '20',
  英語: '30',
  社会: '40',
  理科: '50',
  意識調査: '90',
}

/**
 * 調査ID 1桁目: 教科コード文字
 *  国語=J, 算数=M, 数学=A, 英語=E, 社会=S, 理科=R
 *  意識調査・練習は固定値 0
 *  算数/数学は school_kind により分岐
 */
export const subjectLetter = (
  subject: Subject | null,
  schoolKind: SchoolKind | null,
): string | null => {
  if (!subject) return null
  if (subject === '意識調査') return '0'
  if (subject === '国語') return 'J'
  if (subject === '英語') return 'E'
  if (subject === '社会') return 'S'
  if (subject === '理科') return 'R'
  if (subject === '算数・数学') {
    if (schoolKind === '小学校') return 'M'
    if (schoolKind === '中学校') return 'A'
    return null
  }
  return null
}

/** 調査ID 7桁目: テスト種別文字 (本番=a, プレ=b) */
export const testKindLetter = (testKind: TestKind | null): string | null => {
  if (!testKind) return null
  if (testKind === '本番') return 'a'
  if (testKind === 'プレ') return 'b'
  return null
}

export const GRADE_OPTIONS = (schoolKind: SchoolKind | null): number[] => {
  if (schoolKind === '小学校') return [1, 2, 3, 4, 5, 6]
  if (schoolKind === '中学校') return [1, 2, 3]
  return []
}

const yearLastDigit = (year: number | null): string | null =>
  year && year > 0 ? String(year % 10) : null

/**
 * 商品コード（8桁）
 *  1: 年度下1桁
 *  2: テスト種別 C(本番) / T(プレ)
 *  3: 学校区分 1(小) / 2(中)
 *  4: 学年
 *  5: 学期
 *  6: 固定 0
 *  7-8: 教科
 */
export const buildItemCode = (s: CodeSource): string | null => {
  const y = yearLastDigit(s.schoolYear)
  if (!y || !s.testKind || !s.schoolKind || !s.grade || !s.semester || !s.subject)
    return null
  const k = s.testKind === '本番' ? 'C' : 'T'
  const sk = s.schoolKind === '小学校' ? '1' : '2'
  const sub = SUBJECT_CODE[s.subject]
  return `${y}${k}${sk}${s.grade}${s.semester}0${sub}`
}

/**
 * 製品コード（6桁）
 *  1: 年度下1桁
 *  2-3: 12 (固定: 学調CBT)
 *  4: 種別 0(本番) / P(プレ)
 *  5-6: 学期 01 / 03
 */
export const buildProductCode = (s: CodeSource): string | null => {
  const y = yearLastDigit(s.schoolYear)
  if (!y || !s.testKind || !s.semester) return null
  const k = s.testKind === '本番' ? '0' : 'P'
  const sem = s.semester === 1 ? '01' : '03'
  return `${y}12${k}${sem}`
}

/**
 * 問題ID（14桁）学調CBT
 *  1-2: 年度2桁
 *  3: 教科コード (J/M/A/E/S/R, 意識・練習は0)
 *  4: 学年
 *  5-7: 000 (固定: 学習単元番号)
 *  8-10: 連番 001-999
 *  11: 0 (固定: 全教科書対応フラグ)
 *  12: 1 (固定: 総ルビ版フラグ)
 *  13: 区分 b=ベネッセ作成 / c=意識オリジナル
 *  14: 版 1=1学期 / 3=3学期
 */
export const buildQuestionCode = (
  s: CodeSource & { seqNo?: number | null; kind?: 'b' | 'c' },
): string | null => {
  const subj = subjectLetter(s.subject, s.schoolKind)
  if (
    !subj ||
    !s.grade ||
    !s.semester ||
    !s.schoolYear ||
    s.schoolYear <= 0 ||
    !s.seqNo ||
    s.seqNo < 1 ||
    s.seqNo > 999
  )
    return null
  const yearDigits = String(s.schoolYear % 100).padStart(2, '0')
  const seq = String(s.seqNo).padStart(3, '0')
  const sem = s.semester === 1 ? '1' : '3'
  const kind = s.kind ?? 'b'
  return `${yearDigits}${subj}${s.grade}000${seq}01${kind}${sem}`
}

/** 問題ID 14桁から連番(8-10桁)を抽出 */
export const parseQuestionCodeSeq = (
  code: string | null | undefined,
): number | null => {
  if (!code || code.length !== 14) return null
  const seq = parseInt(code.substring(7, 10), 10)
  return Number.isFinite(seq) ? seq : null
}

/**
 * 調査名のデフォルト
 *  例: 「2026年度全国学力調査小学校1年国語（本番）」
 */
export const buildSurveyName = (s: CodeSource): string | null => {
  if (
    !s.schoolYear ||
    !s.schoolKind ||
    !s.grade ||
    !s.subject ||
    !s.testKind
  )
    return null
  return `${s.schoolYear}年度全国学力調査${s.schoolKind}${s.grade}年${s.subject}（${s.testKind}）`
}

/**
 * 調査ID（15桁）学調CBT
 *  1: 教科コード (J/M/A/E/S/R, 練習・意識は0)
 *  2: 学年
 *  3-4: 00 (固定)
 *  5-6: 00 (固定)
 *  7: テスト種別 (a:本番 / b:プレ / c:練習 / d:復習 / e:意識)
 *  8-9: テスト種別内の表示順 01-99
 *  10-11: 年度2桁
 *  12-14: 000 (固定)
 *  15: 版 (1:1学期 / 3:3学期)
 */
export const buildSurveyCode = (s: CodeSource): string | null => {
  const subj = subjectLetter(s.subject, s.schoolKind)
  const kind = testKindLetter(s.testKind)
  if (!subj || !kind || !s.grade || !s.semester) return null
  if (!s.schoolYear || s.schoolYear <= 0) return null
  if (!s.displayOrder || s.displayOrder < 1 || s.displayOrder > 99) return null
  const yearDigits = String(s.schoolYear % 100).padStart(2, '0')
  const order = String(s.displayOrder).padStart(2, '0')
  const sem = s.semester === 1 ? '1' : '3'
  return `${subj}${s.grade}0000${kind}${order}${yearDigits}000${sem}`
}
