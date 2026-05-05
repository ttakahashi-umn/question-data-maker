import { useEffect, useState } from 'react'
import {
  Button,
  Group,
  Modal,
  Stack,
  Table,
  Text,
  TextInput,
} from '@mantine/core'
import { IconSearch } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'

import { listQuestions } from '../api/questions'
import type { Question } from '../types'

interface Props {
  opened: boolean
  onClose: () => void
  excludeIds?: number[]
  onPick: (q: Question) => void
}

export default function QuestionPickerModal({ opened, onClose, excludeIds = [], onPick }: Props) {
  const { t } = useTranslation()
  const [items, setItems] = useState<Question[]>([])
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!opened) return
    listQuestions({ q: q || undefined }).then(setItems)
  }, [opened, q])

  const visible = items.filter((it) => !excludeIds.includes(it.id))

  return (
    <Modal opened={opened} onClose={onClose} title={t('question.picker.title')} size="xl">
      <Stack gap="md">
        <TextInput
          leftSection={<IconSearch size={14} />}
          placeholder={t('question.picker.search')}
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
        />
        <Table verticalSpacing="xs" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t('step2.col.code')}</Table.Th>
              <Table.Th>{t('step2.col.format')}</Table.Th>
              <Table.Th>{t('step2.col.statement')}</Table.Th>
              <Table.Th w={80} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {visible.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={4}>
                  <Text c="dimmed" ta="center" py="md">
                    {t('question.picker.noResults')}
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
            {visible.map((it) => (
              <Table.Tr key={it.id}>
                <Table.Td>{it.question_code}</Table.Td>
                <Table.Td>{it.answer_format_pattern ?? '-'}</Table.Td>
                <Table.Td>
                  <Text lineClamp={1} maw={400}>
                    {it.statement ?? it.problem_text1 ?? '-'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => onPick(it)}>
                    {t('common.add')}
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            {t('common.close')}
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
