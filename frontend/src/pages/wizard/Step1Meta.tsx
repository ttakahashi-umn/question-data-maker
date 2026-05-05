import {
  Badge,
  Button,
  Card,
  Code,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'

import { createSurvey, updateSurvey } from '../../api/surveys'
import {
  GRADE_OPTIONS,
  buildItemCode,
  buildProductCode,
  buildSurveyCode,
  buildSurveyName,
} from '../../lib/codeBuilder'
import type { SchoolKind, Subject, SurveyInput, TestKind } from '../../types'
import type { WizardOutletContext } from './WizardLayout'

const OPERATIONS = ['新規登録', '更新', '削除']
const TEST_KINDS: TestKind[] = ['本番', 'プレ']
const SCHOOL_KINDS: SchoolKind[] = ['小学校', '中学校']
const SUBJECTS: Subject[] = [
  '国語',
  '算数・数学',
  '英語',
  '社会',
  '理科',
]
const SEMESTERS = [
  { value: '1', label: '1学期' },
  { value: '3', label: '3学期' },
]
// 日本の年度（4月始まり）
const currentFiscalYear = (): number => {
  const now = new Date()
  return now.getMonth() + 1 >= 4 ? now.getFullYear() : now.getFullYear() - 1
}
const FISCAL_YEAR = currentFiscalYear()
const YEAR_OPTIONS = Array.from({ length: 11 }, (_, i) =>
  String(FISCAL_YEAR - 2 + i),
)

function CodeReadout({
  label,
  hint,
  value,
  emptyHint,
}: {
  label: string
  hint: string
  value: string | null
  emptyHint: string
}) {
  return (
    <Stack gap={2}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      {value ? (
        <Code fz="md" c="indigo.7" fw={600} px="xs" py={4}>
          {value}
        </Code>
      ) : (
        <Text size="xs" c="dimmed">
          {emptyHint}
        </Text>
      )}
      <Text size="xs" c="dimmed">
        {hint}
      </Text>
    </Stack>
  )
}

export default function Step1Meta() {
  const { t } = useTranslation()
  const params = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const ctx = params.id
    ? (useOutletContext<WizardOutletContext>() as WizardOutletContext | null)
    : null

  const isEdit = Boolean(params.id)

  const form = useForm<SurveyInput>({
    initialValues: {
      survey_kind: '学力調査',
      operation: '新規登録',
      version_up_flag: 0,
      product_code: null,
      item_code: null,
      survey_name: '',
      survey_code: '',
      target_value: 50,
      time_limit_minutes: 40,
      target_question_count: 25,
      display_order: 1,
      school_year: FISCAL_YEAR,
      semester: 1,
      test_kind: '本番',
      school_kind: null,
      grade: null,
      subject: null,
    },
    validate: {
      survey_name: (v) => (v ? null : t('common.required')),
      time_limit_minutes: (v) => (v && v > 0 ? null : '>= 1'),
    },
  })

  useEffect(() => {
    if (ctx?.survey) {
      const { id, created_at, updated_at, ...rest } = ctx.survey as unknown as {
        id: number
        created_at: string
        updated_at: string
      } & SurveyInput
      void id
      void created_at
      void updated_at
      form.setValues(rest)
      form.resetDirty(rest)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx?.survey?.id])

  const v = form.values

  const autoItemCode = useMemo(
    () =>
      buildItemCode({
        schoolYear: v.school_year,
        semester: v.semester,
        testKind: v.test_kind,
        schoolKind: v.school_kind,
        grade: v.grade,
        subject: v.subject,
      }),
    [v.school_year, v.semester, v.test_kind, v.school_kind, v.grade, v.subject],
  )
  const autoProductCode = useMemo(
    () =>
      buildProductCode({
        schoolYear: v.school_year,
        semester: v.semester,
        testKind: v.test_kind,
        schoolKind: v.school_kind,
        grade: v.grade,
        subject: v.subject,
      }),
    [v.school_year, v.semester, v.test_kind, v.school_kind, v.grade, v.subject],
  )
  const autoSurveyCode = useMemo(
    () =>
      buildSurveyCode({
        schoolYear: v.school_year,
        semester: v.semester,
        testKind: v.test_kind,
        schoolKind: v.school_kind,
        grade: v.grade,
        subject: v.subject,
        displayOrder: v.display_order,
      }),
    [
      v.school_year,
      v.semester,
      v.test_kind,
      v.school_kind,
      v.grade,
      v.subject,
      v.display_order,
    ],
  )
  const autoSurveyName = useMemo(
    () =>
      buildSurveyName({
        schoolYear: v.school_year,
        semester: v.semester,
        testKind: v.test_kind,
        schoolKind: v.school_kind,
        grade: v.grade,
        subject: v.subject,
      }),
    [v.school_year, v.test_kind, v.school_kind, v.grade, v.subject],
  )

  useEffect(() => {
    form.setFieldValue('item_code', autoItemCode)
    form.setFieldValue('product_code', autoProductCode)
    form.setFieldValue('survey_code', autoSurveyCode ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoItemCode, autoProductCode, autoSurveyCode])

  useEffect(() => {
    if (autoSurveyName && !form.isDirty('survey_name')) {
      form.setFieldValue('survey_name', autoSurveyName)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSurveyName])

  useEffect(() => {
    const opts = GRADE_OPTIONS(v.school_kind)
    if (v.grade && opts.length > 0 && !opts.includes(v.grade)) {
      form.setFieldValue('grade', null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.school_kind])

  useEffect(() => {
    if (form.isDirty('time_limit_minutes')) return
    if (v.school_kind === '小学校') form.setFieldValue('time_limit_minutes', 40)
    else if (v.school_kind === '中学校')
      form.setFieldValue('time_limit_minutes', 45)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.school_kind])

  const handleSubmit = async (values: SurveyInput) => {
    if (!values.survey_code) {
      notifications.show({
        message: t('step1.errorMissingSource'),
        color: 'red',
      })
      return
    }
    if (isEdit && ctx?.survey) {
      await updateSurvey(ctx.survey.id, values)
      await ctx.reload()
      notifications.show({ message: t('step1.saved'), color: 'green' })
      navigate(`/surveys/${ctx.survey.id}/questions`)
    } else {
      try {
        const created = await createSurvey(values)
        notifications.show({ message: t('step1.created'), color: 'green' })
        navigate(`/surveys/${created.id}/questions`)
      } catch (err) {
        const status =
          (err as { status?: number; detail?: { detail?: string } } | null)
            ?.status ?? 0
        if (status === 409) {
          form.setFieldError('survey_code', t('step1.errorDuplicateCode'))
          return
        }
        throw err
      }
    }
  }

  const gradeOptions = GRADE_OPTIONS(v.school_kind)

  return (
    <Stack gap="md">
      <Group gap="sm">
        <Title order={3}>{t('step1.title')}</Title>
        <Badge color="indigo" variant="light" size="lg">
          {v.survey_kind}
        </Badge>
      </Group>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Card withBorder mb="md">
          <Title order={5} mb="sm">
            {t('step1.codeBuild')}
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
            <Select
              label={t('step1.field.year')}
              data={YEAR_OPTIONS}
              value={v.school_year ? String(v.school_year) : null}
              onChange={(val) =>
                form.setFieldValue('school_year', val ? Number(val) : null)
              }
              searchable
            />
            <Select
              label={t('step1.field.semester')}
              data={SEMESTERS}
              value={v.semester ? String(v.semester) : null}
              onChange={(val) =>
                form.setFieldValue('semester', val ? Number(val) : null)
              }
            />
            <Select
              label={t('step1.field.testKind')}
              data={TEST_KINDS}
              value={v.test_kind}
              onChange={(val) =>
                form.setFieldValue('test_kind', (val as TestKind) ?? null)
              }
            />
            <Select
              label={t('step1.field.schoolKind')}
              data={SCHOOL_KINDS}
              value={v.school_kind}
              onChange={(val) =>
                form.setFieldValue('school_kind', (val as SchoolKind) ?? null)
              }
            />
            <Select
              label={t('step1.field.grade')}
              data={gradeOptions.map((g) => ({
                value: String(g),
                label: `${g}`,
              }))}
              value={v.grade ? String(v.grade) : null}
              onChange={(val) =>
                form.setFieldValue('grade', val ? Number(val) : null)
              }
              disabled={gradeOptions.length === 0}
            />
            <Select
              label={t('step1.field.subject')}
              data={SUBJECTS}
              value={v.subject}
              onChange={(val) =>
                form.setFieldValue('subject', (val as Subject) ?? null)
              }
            />
            <NumberInput
              label={t('step1.field.displayOrder')}
              description={t('step1.field.displayOrderDesc')}
              min={1}
              max={99}
              value={v.display_order ?? ''}
              onChange={(val) =>
                form.setFieldValue(
                  'display_order',
                  val === '' ? null : Number(val),
                )
              }
            />
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mt="md">
            <CodeReadout
              label={t('step1.field.productCode')}
              hint={t('step1.field.productCodeHint')}
              emptyHint={t('step1.noAuto')}
              value={autoProductCode}
            />
            <CodeReadout
              label={t('step1.field.itemCode')}
              hint={t('step1.field.itemCodeHint')}
              emptyHint={t('step1.noAuto')}
              value={autoItemCode}
            />
            <CodeReadout
              label={t('step1.field.surveyCode')}
              hint={t('step1.field.surveyCodeHint')}
              emptyHint={t('step1.noAuto')}
              value={autoSurveyCode}
            />
          </SimpleGrid>
        </Card>

        <Card withBorder>
          <Title order={5} mb="sm">
            {t('step1.basic')}
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Select
              label={t('step1.field.operation')}
              data={OPERATIONS}
              {...form.getInputProps('operation')}
            />
            <Select
              label={t('step1.field.versionUpFlag')}
              data={[
                { value: '0', label: t('question.options.noFlag') },
                { value: '1', label: t('question.options.yesFlag') },
              ]}
              clearable
              value={
                v.version_up_flag !== null ? String(v.version_up_flag) : null
              }
              onChange={(val) =>
                form.setFieldValue(
                  'version_up_flag',
                  val !== null ? Number(val) : null,
                )
              }
            />
            <TextInput
              label={t('step1.field.surveyName')}
              description={t('step1.field.surveyNameDesc')}
              {...form.getInputProps('survey_name')}
            />
            <NumberInput
              label={t('step1.field.targetValue')}
              min={0}
              max={100}
              decimalScale={1}
              clampBehavior="strict"
              {...form.getInputProps('target_value')}
            />
            <NumberInput
              label={t('step1.field.timeLimit')}
              min={1}
              {...form.getInputProps('time_limit_minutes')}
            />
            <NumberInput
              label={t('step1.field.targetQuestionCount')}
              description={t('step1.field.targetQuestionCountDesc')}
              min={1}
              max={50}
              clampBehavior="strict"
              {...form.getInputProps('target_question_count')}
            />
          </SimpleGrid>
        </Card>

        <Group justify="flex-end" mt="lg">
          <Button type="submit">
            {isEdit ? t('common.saveAndNext') : t('common.createAndNext')}
          </Button>
        </Group>
      </form>
    </Stack>
  )
}
