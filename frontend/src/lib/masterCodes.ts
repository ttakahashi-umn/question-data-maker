import type { SchoolKind, Subject } from '../types'

/** 教科コード (m_subject 連携). 算数/数学は school_kind で分岐. */
export const subjectCodeOf = (
  subject: Subject | null,
  schoolKind: SchoolKind | null,
): string | null => {
  if (!subject) return null
  switch (subject) {
    case '国語':
      return '11000'
    case '算数・数学':
      if (schoolKind === '小学校') return '12000'
      if (schoolKind === '中学校') return '12001'
      return null
    case '英語':
      return '13000'
    case '社会':
      return '14000'
    case '理科':
      return '15000'
    case '意識調査':
      return null
  }
}

/** 学年ID (m_grade 連携). 小=E1〜E6, 中=J1〜J3 */
export const gradeIdOf = (
  schoolKind: SchoolKind | null,
  grade: number | null,
): string | null => {
  if (!schoolKind || !grade) return null
  if (schoolKind === '小学校') return `E${grade}`
  if (schoolKind === '中学校') return `J${grade}`
  return null
}
