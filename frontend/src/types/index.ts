export type AnswerFormat =
  | '単一選択'
  | '複数選択'
  | '分類'
  | '並び替え'
  | '短答'
  | '記述'

export interface QuestionPayload {
  choices: (string | null)[] // 8
  frame_count: number | null
  frames: (string | null)[] // 10
  frame_answers: (string | null)[] // 10
  input_char_limit: number | null
  alternates: (string | null)[] // 20
  wrongs: (string | null)[] // 10
  correct_typology: number | null
  alternate_typologies: (number | null)[] // 20
  wrong_typologies: (number | null)[] // 10
  other_wrong_typology: number | null
  no_answer_typology: number | null
  correct_typology_message: string | null
  alternate_typology_messages: (string | null)[] // 20
  wrong_typology_messages: (string | null)[] // 10
  other_wrong_typology_message: string | null
  no_answer_typology_message: string | null
}

export const emptyPayload = (): QuestionPayload => ({
  choices: Array(8).fill(null),
  frame_count: null,
  frames: Array(10).fill(null),
  frame_answers: Array(10).fill(null),
  input_char_limit: null,
  alternates: Array(20).fill(null),
  wrongs: Array(10).fill(null),
  correct_typology: 1,
  alternate_typologies: Array(20).fill(null),
  wrong_typologies: Array(10).fill(null),
  other_wrong_typology: 10,
  no_answer_typology: 7,
  correct_typology_message: null,
  alternate_typology_messages: Array(20).fill(null),
  wrong_typology_messages: Array(10).fill(null),
  other_wrong_typology_message: null,
  no_answer_typology_message: null,
})

export interface Question {
  id: number
  operation: string | null
  version_up_flag: number | null
  question_code: string
  unit_id: string | null
  area_id: string | null
  perspective_id: string | null
  curriculum_code: string | null
  layout_pattern: string | null
  answer_format_pattern: string | null
  scoring_method: number | null
  intent: string | null
  summary_text: string | null
  statement: string | null
  problem_text1: string | null
  problem_text2: string | null
  body_pre: string | null
  body_post: string | null
  audio_file: string | null
  media_file1: string | null
  media_kind1: number | null
  media_file2: string | null
  media_kind2: number | null
  explanation_top: string | null
  explanation_bottom: string | null
  explanation_media_file: string | null
  explanation_media_kind: number | null
  char_recognition_engine: number | null
  unordered_flag: number | null
  payload: QuestionPayload
  created_at: string
  updated_at: string
}

export type QuestionInput = Omit<Question, 'id' | 'created_at' | 'updated_at'>

export interface SurveyQuestionLink {
  question_id: number
  sort_order: number
  discrimination: number | null
  difficulty: number | null
  guessing: number | null
  question: Question
}

export interface PerspectiveTarget {
  perspective_id: string
  target_value: number
}

export interface AreaTarget {
  area_id: string
  target_value: number
}

export type SurveyKind = '学力調査' | '意識調査'
export type TestKind = '本番' | 'プレ'
export type SchoolKind = '小学校' | '中学校'
export type Subject =
  | '国語'
  | '算数・数学'
  | '英語'
  | '社会'
  | '理科'
  | '意識調査'

export interface Survey {
  id: number
  survey_kind: SurveyKind
  operation: string | null
  version_up_flag: number | null
  product_code: string | null
  item_code: string | null
  survey_name: string
  survey_code: string
  target_value: number | null
  time_limit_minutes: number
  target_question_count: number | null
  display_order: number | null
  school_year: number | null
  semester: number | null
  test_kind: TestKind | null
  school_kind: SchoolKind | null
  grade: number | null
  subject: Subject | null
  created_at: string
  updated_at: string
}

export interface SurveyDetail extends Survey {
  question_links: SurveyQuestionLink[]
  perspective_targets: PerspectiveTarget[]
  area_targets: AreaTarget[]
}

export type SurveyInput = Omit<Survey, 'id' | 'created_at' | 'updated_at'>
