import {
  Anchor,
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { IconDownload } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router-dom'

import { exportSurveyUrl } from '../../api/surveys'
import type { WizardOutletContext } from './WizardLayout'

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack gap={2}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <Text>{value ?? <Text c="dimmed" component="span">—</Text>}</Text>
    </Stack>
  )
}

export default function Step4Review() {
  const { t } = useTranslation()
  const { survey } = useOutletContext<WizardOutletContext>()

  const ready = survey.question_links.length > 0

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={3}>{t('step4.title')}</Title>
        <Button
          leftSection={<IconDownload size={16} />}
          component="a"
          href={exportSurveyUrl(survey.id)}
          disabled={!ready}
        >
          {t('list.downloadExcel')}
        </Button>
      </Group>

      {!ready && <Text c="orange">{t('step4.noQuestions')}</Text>}

      <Card withBorder>
        <Title order={5} mb="sm">
          {t('step4.surveyMeta')}
        </Title>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
          <Field label={t('step1.field.operation')} value={survey.operation} />
          <Field label={t('step1.field.surveyCode')} value={survey.survey_code} />
          <Field label={t('step1.field.surveyName')} value={survey.survey_name} />
          <Field
            label={t('step1.field.timeLimit')}
            value={survey.time_limit_minutes}
          />
          <Field label={t('step1.field.productCode')} value={survey.product_code} />
          <Field label={t('step1.field.itemCode')} value={survey.item_code} />
          <Field label={t('step1.field.targetValue')} value={survey.target_value} />
          <Field
            label={t('step1.field.versionUpFlag')}
            value={survey.version_up_flag}
          />
        </SimpleGrid>
      </Card>

      <Card withBorder>
        <Title order={5} mb="sm">
          {t('step4.questionList')} ({survey.question_links.length})
        </Title>
        <Table verticalSpacing="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t('step2.col.order')}</Table.Th>
              <Table.Th>{t('step2.col.code')}</Table.Th>
              <Table.Th>{t('step2.col.format')}</Table.Th>
              <Table.Th>{t('step2.col.discrimination')}</Table.Th>
              <Table.Th>{t('step2.col.difficulty')}</Table.Th>
              <Table.Th>{t('step2.col.guessing')}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {survey.question_links.map((l) => (
              <Table.Tr key={l.question_id}>
                <Table.Td>{l.sort_order}</Table.Td>
                <Table.Td>{l.question.question_code}</Table.Td>
                <Table.Td>{l.question.answer_format_pattern ?? '-'}</Table.Td>
                <Table.Td>{l.discrimination ?? '-'}</Table.Td>
                <Table.Td>{l.difficulty ?? '-'}</Table.Td>
                <Table.Td>{l.guessing ?? '-'}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Card withBorder>
          <Title order={5} mb="sm">
            {t('step4.perspectiveTargets')} ({survey.perspective_targets.length})
          </Title>
          {survey.perspective_targets.length === 0 ? (
            <Text c="dimmed">{t('step4.noTargets')}</Text>
          ) : (
            <Stack gap={4}>
              {survey.perspective_targets.map((target) => (
                <Group key={target.perspective_id} justify="space-between">
                  <Badge variant="light">{target.perspective_id}</Badge>
                  <Text>{target.target_value}</Text>
                </Group>
              ))}
            </Stack>
          )}
        </Card>
        <Card withBorder>
          <Title order={5} mb="sm">
            {t('step4.areaTargets')} ({survey.area_targets.length})
          </Title>
          {survey.area_targets.length === 0 ? (
            <Text c="dimmed">{t('step4.noTargets')}</Text>
          ) : (
            <Stack gap={4}>
              {survey.area_targets.map((target) => (
                <Group key={target.area_id} justify="space-between">
                  <Badge variant="light">{target.area_id}</Badge>
                  <Text>{target.target_value}</Text>
                </Group>
              ))}
            </Stack>
          )}
        </Card>
      </SimpleGrid>

      <Anchor size="xs" c="dimmed" href={exportSurveyUrl(survey.id)}>
        {t('step4.directLink')}: {exportSurveyUrl(survey.id)}
      </Anchor>
    </Stack>
  )
}
