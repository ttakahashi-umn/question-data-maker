import { request } from './client'
import type { Question, QuestionInput } from '../types'

export interface QuestionFilters {
  q?: string
  answer_format_pattern?: string
  unit_id?: string
  area_id?: string
  perspective_id?: string
}

export const listQuestions = (filters: QuestionFilters = {}) =>
  request<Question[]>('/api/questions', {
    query: filters as Record<string, string | undefined>,
  })

export const getQuestion = (id: number) =>
  request<Question>(`/api/questions/${id}`)

export const createQuestion = (body: QuestionInput) =>
  request<Question>('/api/questions', { method: 'POST', body })

export const updateQuestion = (id: number, body: Partial<QuestionInput>) =>
  request<Question>(`/api/questions/${id}`, { method: 'PUT', body })

export const deleteQuestion = (id: number) =>
  request<void>(`/api/questions/${id}`, { method: 'DELETE' })

export interface SuggestCodeResponse {
  available: boolean
  seq_no: number | null
  code: string | null
}

export const suggestQuestionCode = (params: {
  year: string
  subject: string
  grade: number
  semester: number
  kind?: string
}) =>
  request<SuggestCodeResponse>('/api/questions/suggest-code', {
    query: params as Record<string, string | number | undefined>,
  })
