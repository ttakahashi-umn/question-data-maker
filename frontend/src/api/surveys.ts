import { request } from './client'
import type {
  AreaTarget,
  PerspectiveTarget,
  Survey,
  SurveyDetail,
  SurveyInput,
} from '../types'

export const listSurveys = () => request<Survey[]>('/api/surveys')

export const getSurvey = (id: number) =>
  request<SurveyDetail>(`/api/surveys/${id}`)

export const createSurvey = (body: SurveyInput) =>
  request<Survey>('/api/surveys', { method: 'POST', body })

export const updateSurvey = (id: number, body: Partial<SurveyInput>) =>
  request<Survey>(`/api/surveys/${id}`, { method: 'PUT', body })

export const deleteSurvey = (id: number) =>
  request<void>(`/api/surveys/${id}`, { method: 'DELETE' })

export const addSurveyQuestion = (
  surveyId: number,
  body: {
    question_id: number
    sort_order?: number | null
    discrimination?: number | null
    difficulty?: number | null
    guessing?: number | null
  },
) =>
  request<SurveyDetail>(`/api/surveys/${surveyId}/questions`, {
    method: 'POST',
    body,
  })

export const updateSurveyQuestion = (
  surveyId: number,
  questionId: number,
  body: {
    sort_order?: number | null
    discrimination?: number | null
    difficulty?: number | null
    guessing?: number | null
  },
) =>
  request<SurveyDetail>(`/api/surveys/${surveyId}/questions/${questionId}`, {
    method: 'PUT',
    body,
  })

export const removeSurveyQuestion = (surveyId: number, questionId: number) =>
  request<void>(`/api/surveys/${surveyId}/questions/${questionId}`, {
    method: 'DELETE',
  })

export const reorderSurveyQuestions = (
  surveyId: number,
  items: { question_id: number; sort_order: number }[],
) =>
  request<SurveyDetail>(`/api/surveys/${surveyId}/questions/reorder`, {
    method: 'PUT',
    body: items,
  })

export const replacePerspectiveTargets = (
  surveyId: number,
  items: PerspectiveTarget[],
) =>
  request<SurveyDetail>(`/api/surveys/${surveyId}/perspective-targets`, {
    method: 'PUT',
    body: items,
  })

export const replaceAreaTargets = (surveyId: number, items: AreaTarget[]) =>
  request<SurveyDetail>(`/api/surveys/${surveyId}/area-targets`, {
    method: 'PUT',
    body: items,
  })

export const exportSurveyUrl = (surveyId: number) =>
  `/api/surveys/${surveyId}/export`
