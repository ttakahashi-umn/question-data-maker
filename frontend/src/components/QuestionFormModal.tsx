import { useEffect, useState } from 'react'
import {
  Accordion,
  Button,
  Group,
  Modal,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { useTranslation } from 'react-i18next'

import { listAnswerTypes, listAreas, listUnits } from '../api/master'
import type { MasterAnswerType, MasterArea, MasterUnit } from '../api/master'
import {
  createQuestion,
  suggestQuestionCode,
  updateQuestion,
} from '../api/questions'
import {
  buildQuestionCode,
  parseQuestionCodeSeq,
  subjectLetter,
} from '../lib/codeBuilder'
import {
  availableAnswerLayouts,
  availableProblemLayouts,
  computeFieldLimits,
} from '../lib/layoutPatterns'
import { emptyPayload } from '../types'
import type {
  Question,
  QuestionInput,
  QuestionPayload,
  SchoolKind,
  Subject,
} from '../types'

const PERSPECTIVE_OPTIONS = [
  { value: '1', label: '知識・技能 (1)' },
  { value: '2', label: '思考・判断・表現 (2)' },
]

const buildEmpty = (): QuestionInput => ({
  operation: '新規登録',
  version_up_flag: 0,
  question_code: '',
  unit_id: null,
  area_id: null,
  perspective_id: PERSPECTIVE_OPTIONS[0].value,
  curriculum_code: null,
  layout_pattern: null,
  answer_format_pattern: null,
  scoring_method: 1,
  intent: null,
  summary_text: null,
  statement: null,
  problem_text1: null,
  problem_text2: null,
  body_pre: null,
  body_post: null,
  audio_file: null,
  media_file1: null,
  media_kind1: null,
  media_file2: null,
  media_kind2: null,
  explanation_top: null,
  explanation_bottom: null,
  explanation_media_file: null,
  explanation_media_kind: null,
  char_recognition_engine: null,
  unordered_flag: null,
  payload: emptyPayload(),
})

interface ListInputProps {
  label: string
  values: (string | number | null)[]
  onChange: (values: (string | number | null)[]) => void
  numeric?: boolean
  /** 0..max-1 のみ活性。未指定なら全件活性 */
  activeCount?: number
  /** 指定すると数値 Select 形式で表示 (numeric と併用) */
  selectOptions?: { value: string; label: string }[]
}

function ListInput({
  label,
  values,
  onChange,
  numeric,
  activeCount,
  selectOptions,
}: ListInputProps) {
  const { t } = useTranslation()
  const max = activeCount ?? values.length
  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        {label}
        {activeCount !== undefined && (
          <Text component="span" size="xs" c="dimmed" ml={6}>
            {t('question.activeRange', { max: activeCount })}
          </Text>
        )}
      </Text>
      <SimpleGrid cols={{ base: 2, sm: 4, md: 5 }} spacing="xs">
        {values.map((v, idx) => {
          const disabled = idx >= max
          return (
            <Group gap={4} key={idx} wrap="nowrap">
              <Text size="xs" c="dimmed" w={28} ta="right">
                {idx + 1}
              </Text>
              {selectOptions ? (
                <Select
                  size="xs"
                  searchable
                  disabled={disabled}
                  data={selectOptions}
                  value={v !== null && v !== undefined ? String(v) : null}
                  onChange={(val) => {
                    const next = [...values]
                    next[idx] = val === null ? null : Number(val)
                    onChange(next)
                  }}
                />
              ) : numeric ? (
                <NumberInput
                  size="xs"
                  disabled={disabled}
                  value={v as number | null ?? ''}
                  onChange={(val) => {
                    const next = [...values]
                    next[idx] = val === '' ? null : Number(val)
                    onChange(next)
                  }}
                />
              ) : (
                <TextInput
                  size="xs"
                  disabled={disabled}
                  value={(v as string | null) ?? ''}
                  onChange={(e) => {
                    const next = [...values]
                    next[idx] = e.currentTarget.value || null
                    onChange(next)
                  }}
                />
              )}
            </Group>
          )
        })}
      </SimpleGrid>
    </Stack>
  )
}

export interface SurveyContextForQuestion {
  schoolYear: number | null
  semester: number | null
  schoolKind: SchoolKind | null
  grade: number | null
  subject: Subject | null
}

interface Props {
  opened: boolean
  onClose: () => void
  initial?: Question | null
  onSaved: (q: Question) => void
  /** 親調査の教科 — 問題/解答レイアウトの絞り込みに使用 */
  subjectFilter?: Subject | null
  /** 親調査の subject_code — 単元/領域マスタの絞り込みに使用 */
  subjectCodeFilter?: string | null
  /** 親調査の grade_id (E1〜J3) — 単元マスタの絞り込みに使用 */
  gradeIdFilter?: string | null
  /** 親調査の context — 問題ID自動算出に使用 */
  surveyContext?: SurveyContextForQuestion | null
}

export default function QuestionFormModal({
  opened,
  onClose,
  initial,
  onSaved,
  subjectFilter = null,
  subjectCodeFilter = null,
  gradeIdFilter = null,
  surveyContext = null,
}: Props) {
  const { t } = useTranslation()
  const form = useForm<QuestionInput>({
    initialValues: buildEmpty(),
    validate: {
      question_code: (v) => (v ? null : t('common.required')),
    },
  })

  const [units, setUnits] = useState<MasterUnit[]>([])
  const [areas, setAreas] = useState<MasterArea[]>([])
  const [answerTypes, setAnswerTypes] = useState<MasterAnswerType[]>([])
  const [seqNo, setSeqNo] = useState<number | null>(null)

  useEffect(() => {
    if (!opened) return
    void listAnswerTypes().then(setAnswerTypes)
  }, [opened])

  useEffect(() => {
    if (!opened || !subjectCodeFilter) {
      setUnits([])
      setAreas([])
      return
    }
    void listUnits({
      subject_code: subjectCodeFilter,
      grade_id: gradeIdFilter ?? undefined,
    }).then((data) => {
      setUnits(data)
      if (!initial && data.length > 0 && !form.values.unit_id) {
        form.setFieldValue('unit_id', data[0].unit_id)
      }
    })
    void listAreas({ subject_code: subjectCodeFilter }).then((data) => {
      setAreas(data)
      if (!initial && data.length > 0 && !form.values.area_id) {
        form.setFieldValue('area_id', data[0].area_id)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, subjectCodeFilter, gradeIdFilter])

  // 連番が決まれば問題IDを自動算出 (ユーザが書き換え後は同期しない)
  useEffect(() => {
    if (!surveyContext || !seqNo) return
    const code = buildQuestionCode({
      schoolYear: surveyContext.schoolYear,
      semester: surveyContext.semester,
      testKind: null,
      schoolKind: surveyContext.schoolKind,
      grade: surveyContext.grade,
      subject: surveyContext.subject,
      seqNo,
    })
    if (code && !form.isDirty('question_code')) {
      form.setFieldValue('question_code', code)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seqNo, surveyContext])

  // レイアウト変更時に活性範囲外の値を null にクリア
  const layoutPattern = form.values.layout_pattern
  const answerPattern = form.values.answer_format_pattern
  useEffect(() => {
    if (!opened) return
    const lim = computeFieldLimits(layoutPattern, answerPattern)
    const cur = form.values.payload
    const trim = <T,>(arr: T[], keep: number): T[] =>
      arr.map((v, i) => (i >= keep ? (null as T) : v))
    const next: typeof cur = {
      ...cur,
      choices: trim(cur.choices, lim.choiceMax),
      frames: trim(cur.frames, lim.frameMax),
      frame_answers: trim(
        cur.frame_answers,
        lim.answerKind === 'multi-frame' ? lim.frameMax : 1,
      ),
      frame_count:
        lim.answerKind === 'multi-frame'
          ? cur.frame_count && cur.frame_count > lim.frameMax
            ? lim.frameMax
            : cur.frame_count
          : null,
      input_char_limit:
        lim.answerKind === 'text-input' ? cur.input_char_limit : null,
    }
    form.setFieldValue('payload', next)
    if (!lim.audioAllowed && form.values.audio_file)
      form.setFieldValue('audio_file', null)
    if (lim.figureCount === 0 && form.values.media_file1)
      form.setFieldValue('media_file1', null)
    if (lim.figureCount < 2) {
      if (form.values.media_file2) form.setFieldValue('media_file2', null)
      if (form.values.media_kind2) form.setFieldValue('media_kind2', null)
    }
    if (!lim.unorderedFlagApplicable && form.values.unordered_flag !== null) {
      form.setFieldValue('unordered_flag', null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutPattern, answerPattern])

  useEffect(() => {
    if (!opened) return
    if (initial) {
      const { id, created_at, updated_at, ...rest } = initial
      void id
      void created_at
      void updated_at
      form.setValues({
        ...rest,
        payload: { ...emptyPayload(), ...rest.payload },
      })
      form.resetDirty()
      setSeqNo(parseQuestionCodeSeq(initial.question_code))
    } else {
      const empty = buildEmpty()
      const layouts = availableProblemLayouts(subjectFilter ?? null)
      if (layouts.length > 0) {
        empty.layout_pattern = layouts[0].name
      }
      form.setValues(empty)
      form.resetDirty()
      // 新規: 親調査 context があれば次の空き連番を取得
      const subj = subjectLetter(
        surveyContext?.subject ?? null,
        surveyContext?.schoolKind ?? null,
      )
      if (
        surveyContext?.schoolYear &&
        surveyContext.semester &&
        surveyContext.grade &&
        subj
      ) {
        const yearDigits = String(surveyContext.schoolYear % 100).padStart(2, '0')
        void suggestQuestionCode({
          year: yearDigits,
          subject: subj,
          grade: surveyContext.grade,
          semester: surveyContext.semester,
        }).then((res) => {
          if (res.available && res.seq_no) setSeqNo(res.seq_no)
        })
      } else {
        setSeqNo(null)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, initial?.id])

  const setPayload = (patch: Partial<QuestionPayload>) => {
    form.setFieldValue('payload', { ...form.values.payload, ...patch })
  }

  const handleSubmit = async (values: QuestionInput) => {
    try {
      const saved = initial
        ? await updateQuestion(initial.id, values)
        : await createQuestion(values)
      notifications.show({ message: t('question.saved'), color: 'green' })
      onSaved(saved)
      onClose()
    } catch (err) {
      const status = (err as { status?: number } | null)?.status
      if (status !== 409) {
        notifications.show({ message: t('question.saveFailed'), color: 'red' })
        return
      }
      const subj = subjectLetter(
        surveyContext?.subject ?? null,
        surveyContext?.schoolKind ?? null,
      )
      if (
        surveyContext?.schoolYear &&
        surveyContext.semester &&
        surveyContext.grade &&
        subj
      ) {
        const yearDigits = String(surveyContext.schoolYear % 100).padStart(2, '0')
        const res = await suggestQuestionCode({
          year: yearDigits,
          subject: subj,
          grade: surveyContext.grade,
          semester: surveyContext.semester,
        })
        if (res.available && res.code && res.seq_no) {
          setSeqNo(res.seq_no)
          form.setFieldValue('question_code', res.code)
          form.resetDirty({ ...values, question_code: res.code })
          form.setFieldError(
            'question_code',
            t('question.duplicateSuggested', {
              old: values.question_code,
              new: res.code,
            }),
          )
          notifications.show({
            message: t('question.duplicateNotice', { new: res.code }),
            color: 'yellow',
          })
          return
        }
      }
      form.setFieldError('question_code', t('question.duplicateCode'))
    }
  }

  const p = form.values.payload
  const typologyOptions = answerTypes.map((at) => ({
    value: String(at.answer_type_code),
    label: `${at.description} (${at.answer_type_code})`,
  }))
  const limits = computeFieldLimits(
    form.values.layout_pattern,
    form.values.answer_format_pattern,
  )

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initial ? t('question.editTitle') : t('question.createTitle')}
      size="xl"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
            <NumberInput
              label={t('question.field.seqNo')}
              description={t('question.field.seqNoDesc')}
              min={1}
              max={999}
              clampBehavior="strict"
              value={seqNo ?? ''}
              onChange={(v) => {
                setSeqNo(v === '' ? null : Number(v))
                form.resetDirty({
                  ...form.values,
                  question_code: form.values.question_code,
                })
              }}
              disabled={!surveyContext?.subject}
            />
            <TextInput
              label={t('question.field.questionCode')}
              description={t('question.field.questionCodeDesc')}
              {...form.getInputProps('question_code')}
            />
            <Select
              label={t('question.field.operation')}
              data={['新規登録', '更新', '削除']}
              {...form.getInputProps('operation')}
            />
            <Select
              label={t('question.field.versionUpFlag')}
              data={[
                { value: '0', label: t('question.options.noFlag') },
                { value: '1', label: t('question.options.yesFlag') },
              ]}
              value={
                form.values.version_up_flag !== null
                  ? String(form.values.version_up_flag)
                  : null
              }
              onChange={(val) =>
                form.setFieldValue(
                  'version_up_flag',
                  val !== null ? Number(val) : null,
                )
              }
            />
            <Select
              label={t('question.field.unitId')}
              data={units.map((u) => ({
                value: u.unit_id,
                label: `${u.unit_name} (${u.unit_id})`,
              }))}
              searchable
              description={
                subjectCodeFilter
                  ? gradeIdFilter
                    ? t('question.hint.subjectGradeMaster', {
                        subject: subjectCodeFilter,
                        grade: gradeIdFilter,
                      })
                    : t('question.hint.subjectMaster', { subject: subjectCodeFilter })
                  : t('question.hint.selectSurveyFirst')
              }
              {...form.getInputProps('unit_id')}
            />
            <Select
              label={t('question.field.areaId')}
              data={areas.map((a) => ({
                value: a.area_id,
                label: `${a.area_name} (${a.area_id})`,
              }))}
              searchable
              description={
                subjectCodeFilter
                  ? t('question.hint.subjectMaster', { subject: subjectCodeFilter })
                  : t('question.hint.selectSurveyFirst')
              }
              {...form.getInputProps('area_id')}
            />
            <Select
              label={t('question.field.perspectiveId')}
              data={[
                { value: '1', label: t('question.options.perspective1') },
                { value: '2', label: t('question.options.perspective2') },
              ]}
              {...form.getInputProps('perspective_id')}
            />
            <Select
              label={t('question.field.scoringMethod')}
              data={[
                { value: '1', label: t('question.options.autoScore') },
                { value: '2', label: t('question.options.manualScore') },
              ]}
              value={
                form.values.scoring_method !== null
                  ? String(form.values.scoring_method)
                  : null
              }
              onChange={(v) =>
                form.setFieldValue('scoring_method', v ? Number(v) : null)
              }
            />
            <Select
              label={t('question.field.layoutPattern')}
              data={availableProblemLayouts(subjectFilter).map((l) => ({
                value: l.name,
                label: `${l.name}${l.orientation === '縦書き' ? '（縦書き）' : ''}`,
              }))}
              searchable
              description={
                subjectFilter
                  ? t('question.hint.subjectFilter', { subject: subjectFilter })
                  : t('question.hint.allSubjects')
              }
              {...form.getInputProps('layout_pattern')}
            />
            <Select
              label={t('question.field.answerFormat')}
              data={availableAnswerLayouts(
                subjectFilter,
                form.values.layout_pattern,
              ).map((l) => ({
                value: l.name,
                label: `${l.name}（${l.answerStyles.join('/')}）`,
              }))}
              searchable
              description={
                form.values.layout_pattern
                  ? t('question.hint.answerCombo', {
                      layout: form.values.layout_pattern,
                    })
                  : t('question.hint.selectLayoutFirst')
              }
              {...form.getInputProps('answer_format_pattern')}
            />
            <Select
              label={t('question.field.unorderedFlag')}
              data={[
                { value: '0', label: t('question.options.noFlag') },
                { value: '1', label: t('question.options.yesFlag') },
              ]}
              description={
                limits.unorderedFlagApplicable
                  ? undefined
                  : t('question.hint.multiSelectOnly')
              }
              disabled={!limits.unorderedFlagApplicable}
              value={
                form.values.unordered_flag !== null
                  ? String(form.values.unordered_flag)
                  : null
              }
              onChange={(val) =>
                form.setFieldValue(
                  'unordered_flag',
                  val !== null ? Number(val) : null,
                )
              }
            />
          </SimpleGrid>

          <Textarea
            label={t('question.field.intent')}
            autosize
            {...form.getInputProps('intent')}
          />
          <Textarea
            label={t('question.field.summaryText')}
            autosize
            {...form.getInputProps('summary_text')}
          />
          <Textarea
            label={t('question.field.statement')}
            autosize
            {...form.getInputProps('statement')}
          />
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            <Textarea
              label={t('question.field.problemText1')}
              autosize
              {...form.getInputProps('problem_text1')}
            />
            <Textarea
              label={t('question.field.problemText2')}
              autosize
              {...form.getInputProps('problem_text2')}
            />
            <Textarea
              label={t('question.field.bodyPre')}
              autosize
              {...form.getInputProps('body_pre')}
            />
            <Textarea
              label={t('question.field.bodyPost')}
              autosize
              {...form.getInputProps('body_post')}
            />
          </SimpleGrid>

          <Accordion variant="separated" multiple>
            <Accordion.Item value="media">
              <Accordion.Control>{t('question.section.media')}</Accordion.Control>
              <Accordion.Panel>
                <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
                  <TextInput
                    label={t('question.field.audioFile')}
                    description={limits.audioAllowed ? undefined : t('question.hint.audioNotSupported')}
                    disabled={!limits.audioAllowed}
                    {...form.getInputProps('audio_file')}
                  />
                  <TextInput
                    label={t('question.field.mediaFile1')}
                    description={limits.figureCount === 0 ? t('question.hint.noFigure') : undefined}
                    disabled={limits.figureCount === 0}
                    {...form.getInputProps('media_file1')}
                  />
                  <NumberInput
                    label={t('question.field.mediaKind1')}
                    description="1 / 2"
                    disabled={limits.figureCount === 0 && !limits.videoAllowed}
                    {...form.getInputProps('media_kind1')}
                  />
                  <TextInput
                    label={t('question.field.mediaFile2')}
                    description={limits.figureCount < 2 ? t('question.hint.singleFigure') : undefined}
                    disabled={limits.figureCount < 2}
                    {...form.getInputProps('media_file2')}
                  />
                  <NumberInput
                    label={t('question.field.mediaKind2')}
                    disabled={limits.figureCount < 2}
                    {...form.getInputProps('media_kind2')}
                  />
                  <TextInput
                    label={t('question.field.explanationMediaFile')}
                    {...form.getInputProps('explanation_media_file')}
                  />
                  <NumberInput
                    label={t('question.field.explanationMediaKind')}
                    {...form.getInputProps('explanation_media_kind')}
                  />
                </SimpleGrid>
                <Textarea
                  mt="sm"
                  label={t('question.field.explanationTop')}
                  autosize
                  {...form.getInputProps('explanation_top')}
                />
                <Textarea
                  mt="sm"
                  label={t('question.field.explanationBottom')}
                  autosize
                  {...form.getInputProps('explanation_bottom')}
                />
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="choices">
              <Accordion.Control>{t('question.section.choices')}</Accordion.Control>
              <Accordion.Panel>
                <Stack gap="md">
                  <ListInput
                    label={`${t('question.field.choices')} 1-8`}
                    values={p.choices}
                    activeCount={limits.choiceMax}
                    onChange={(v) => setPayload({ choices: v as (string | null)[] })}
                  />
                  <NumberInput
                    label={t('question.field.frameCount')}
                    description={
                      limits.answerKind === 'multi-frame'
                        ? t('question.hint.ddOnly', { max: limits.frameMax })
                        : t('question.hint.framesNotUsed')
                    }
                    min={0}
                    max={limits.frameMax || undefined}
                    clampBehavior="strict"
                    disabled={limits.answerKind !== 'multi-frame'}
                    value={p.frame_count ?? ''}
                    onChange={(v) =>
                      setPayload({ frame_count: v === '' ? null : Number(v) })
                    }
                  />
                  <ListInput
                    label={`${t('question.field.frames')} 1-10`}
                    values={p.frames}
                    activeCount={limits.frameMax}
                    onChange={(v) => setPayload({ frames: v as (string | null)[] })}
                  />
                  <ListInput
                    label={t('question.field.frameAnswers')}
                    values={p.frame_answers}
                    activeCount={
                      limits.answerKind === 'multi-frame'
                        ? limits.frameMax
                        : 1
                    }
                    onChange={(v) =>
                      setPayload({ frame_answers: v as (string | null)[] })
                    }
                  />
                  <NumberInput
                    label={t('question.field.inputCharLimit')}
                    description={
                      limits.answerKind === 'text-input'
                        ? undefined
                        : t('question.hint.directInputOnly')
                    }
                    disabled={limits.answerKind !== 'text-input'}
                    value={p.input_char_limit ?? ''}
                    onChange={(v) =>
                      setPayload({ input_char_limit: v === '' ? null : Number(v) })
                    }
                  />
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="alternates">
              <Accordion.Control>{t('question.section.alternates')}</Accordion.Control>
              <Accordion.Panel>
                <Stack gap="md">
                  <ListInput
                    label={`${t('question.field.alternates')} 1-20`}
                    values={p.alternates}
                    onChange={(v) =>
                      setPayload({ alternates: v as (string | null)[] })
                    }
                  />
                  <ListInput
                    label={`${t('question.field.alternateTypologies')} 1-20`}
                    numeric
                    selectOptions={typologyOptions}
                    values={p.alternate_typologies}
                    onChange={(v) =>
                      setPayload({
                        alternate_typologies: v as (number | null)[],
                      })
                    }
                  />
                  <ListInput
                    label={`${t('question.field.alternateTypologyMessages')} 1-20`}
                    values={p.alternate_typology_messages}
                    onChange={(v) =>
                      setPayload({
                        alternate_typology_messages: v as (string | null)[],
                      })
                    }
                  />
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="wrongs">
              <Accordion.Control>{t('question.section.wrongs')}</Accordion.Control>
              <Accordion.Panel>
                <Stack gap="md">
                  <ListInput
                    label={`${t('question.field.wrongs')} 1-10`}
                    values={p.wrongs}
                    onChange={(v) => setPayload({ wrongs: v as (string | null)[] })}
                  />
                  <ListInput
                    label={`${t('question.field.wrongTypologies')} 1-10`}
                    numeric
                    selectOptions={typologyOptions}
                    values={p.wrong_typologies}
                    onChange={(v) =>
                      setPayload({ wrong_typologies: v as (number | null)[] })
                    }
                  />
                  <ListInput
                    label={`${t('question.field.wrongTypologyMessages')} 1-10`}
                    values={p.wrong_typology_messages}
                    onChange={(v) =>
                      setPayload({
                        wrong_typology_messages: v as (string | null)[],
                      })
                    }
                  />
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="misc-typology">
              <Accordion.Control>{t('question.section.miscTypology')}</Accordion.Control>
              <Accordion.Panel>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  <Select
                    label={t('question.field.correctTypology')}
                    searchable
                    data={typologyOptions}
                    value={
                      p.correct_typology !== null && p.correct_typology !== undefined
                        ? String(p.correct_typology)
                        : null
                    }
                    onChange={(v) =>
                      setPayload({
                        correct_typology: v === null ? null : Number(v),
                      })
                    }
                  />
                  <TextInput
                    label={t('question.field.correctTypologyMessage')}
                    value={p.correct_typology_message ?? ''}
                    onChange={(e) =>
                      setPayload({
                        correct_typology_message:
                          e.currentTarget.value || null,
                      })
                    }
                  />
                  <Select
                    label={t('question.field.otherWrongTypology')}
                    searchable
                    clearable
                    data={typologyOptions}
                    value={
                      p.other_wrong_typology !== null &&
                      p.other_wrong_typology !== undefined
                        ? String(p.other_wrong_typology)
                        : null
                    }
                    onChange={(v) =>
                      setPayload({
                        other_wrong_typology: v === null ? null : Number(v),
                      })
                    }
                  />
                  <TextInput
                    label={t('question.field.otherWrongTypologyMessage')}
                    value={p.other_wrong_typology_message ?? ''}
                    onChange={(e) =>
                      setPayload({
                        other_wrong_typology_message:
                          e.currentTarget.value || null,
                      })
                    }
                  />
                  <Select
                    label={t('question.field.noAnswerTypology')}
                    searchable
                    clearable
                    data={typologyOptions}
                    value={
                      p.no_answer_typology !== null &&
                      p.no_answer_typology !== undefined
                        ? String(p.no_answer_typology)
                        : null
                    }
                    onChange={(v) =>
                      setPayload({
                        no_answer_typology: v === null ? null : Number(v),
                      })
                    }
                  />
                  <TextInput
                    label={t('question.field.noAnswerTypologyMessage')}
                    value={p.no_answer_typology_message ?? ''}
                    onChange={(e) =>
                      setPayload({
                        no_answer_typology_message:
                          e.currentTarget.value || null,
                      })
                    }
                  />
                </SimpleGrid>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>

          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('common.save')}</Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
