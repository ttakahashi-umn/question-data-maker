import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Group,
  Stack,
  Table,
  Text,
  Title,
  ActionIcon,
} from '@mantine/core'
import { IconPlus, IconTrash, IconDownload } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { modals } from '@mantine/modals'
import { notifications } from '@mantine/notifications'

import { deleteSurvey, exportSurveyUrl, listSurveys } from '../api/surveys'
import type { Survey } from '../types'

export default function SurveyListPage() {
  const { t, i18n } = useTranslation()
  const [surveys, setSurveys] = useState<Survey[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    listSurveys()
      .then(setSurveys)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = (s: Survey) => {
    modals.openConfirmModal({
      title: t('list.deleteConfirmTitle'),
      children: (
        <Text size="sm">{t('list.deleteConfirmBody', { name: s.survey_name })}</Text>
      ),
      labels: { confirm: t('common.delete'), cancel: t('common.cancel') },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await deleteSurvey(s.id)
        notifications.show({ message: t('list.deleted'), color: 'green' })
        load()
      },
    })
  }

  const locale = i18n.language?.startsWith('ja')
    ? 'ja-JP'
    : i18n.language?.startsWith('vi')
    ? 'vi-VN'
    : 'en-US'

  return (
    <Stack gap="md" p="md">
      <Group justify="space-between">
        <Title order={2}>{t('list.title')}</Title>
        <Button
          leftSection={<IconPlus size={16} />}
          component={Link}
          to="/surveys/new"
        >
          {t('list.newSurvey')}
        </Button>
      </Group>

      <Card withBorder padding={0}>
        <Table verticalSpacing="sm" striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t('list.col.code')}</Table.Th>
              <Table.Th>{t('list.col.name')}</Table.Th>
              <Table.Th>{t('list.col.timeLimit')}</Table.Th>
              <Table.Th>{t('list.col.target')}</Table.Th>
              <Table.Th>{t('list.col.updatedAt')}</Table.Th>
              <Table.Th w={140} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {!loading && surveys.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text c="dimmed" ta="center" py="md">
                    {t('list.empty')}
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
            {surveys.map((s) => (
              <Table.Tr
                key={s.id}
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/surveys/${s.id}/meta`)}
              >
                <Table.Td>{s.survey_code}</Table.Td>
                <Table.Td>{s.survey_name}</Table.Td>
                <Table.Td>{s.time_limit_minutes}</Table.Td>
                <Table.Td>{s.target_value ?? '-'}</Table.Td>
                <Table.Td>{new Date(s.updated_at).toLocaleString(locale)}</Table.Td>
                <Table.Td onClick={(e) => e.stopPropagation()}>
                  <Group gap="xs" justify="flex-end">
                    <ActionIcon
                      variant="light"
                      component="a"
                      href={exportSurveyUrl(s.id)}
                      title={t('list.downloadExcel')}
                    >
                      <IconDownload size={16} />
                    </ActionIcon>
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => handleDelete(s)}
                      title={t('common.delete')}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  )
}
