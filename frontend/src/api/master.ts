import { request } from './client'

export interface MasterUnit {
  unit_id: string
  grade_id: string
  subject_code: string
  unit_name: string
  sort_no: number
  publish_company_code: string | null
  registration_fiscal_year: string | null
}

export interface MasterArea {
  area_id: string
  subject_code: string
  area_name: string
  registration_fiscal_year: string | null
}

export const listUnits = (filters: { subject_code?: string; grade_id?: string } = {}) =>
  request<MasterUnit[]>('/api/master/units', {
    query: filters as Record<string, string | undefined>,
  })

export const listAreas = (filters: { subject_code?: string } = {}) =>
  request<MasterArea[]>('/api/master/areas', {
    query: filters as Record<string, string | undefined>,
  })

export interface MasterAnswerType {
  answer_type_code: number
  is_correct: number
  description: string
}

export const listAnswerTypes = () =>
  request<MasterAnswerType[]>('/api/master/answer-types')
