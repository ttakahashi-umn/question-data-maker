import { useState } from 'react'
import {
  ActionIcon,
  Button,
  Card,
  Group,
  NumberInput,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import {
  IconGripVertical,
  IconPencil,
  IconPlus,
  IconTrash,
  IconUserPlus,
} from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router-dom'
import { notifications } from '@mantine/notifications'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import {
  addSurveyQuestion,
  removeSurveyQuestion,
  reorderSurveyQuestions,
  updateSurveyQuestion,
} from '../../api/surveys'
import QuestionFormModal from '../../components/QuestionFormModal'
import QuestionPickerModal from '../../components/QuestionPickerModal'
import { gradeIdOf, subjectCodeOf } from '../../lib/masterCodes'
import type { Question, SurveyQuestionLink } from '../../types'
import type { WizardOutletContext } from './WizardLayout'

interface RowProps {
  link: SurveyQuestionLink
  onUpdate: (
    questionId: number,
    body: {
      discrimination?: number | null
      difficulty?: number | null
      guessing?: number | null
    },
  ) => void
  onRemove: (questionId: number) => void
  onEdit: (q: Question) => void
}

function SortableRow({ link, onUpdate, onRemove, onEdit }: RowProps) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: String(link.question_id) })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: isDragging ? '#e9ecef' : undefined,
  }
  return (
    <Table.Tr ref={setNodeRef} style={style}>
      <Table.Td>
        <ActionIcon
          variant="subtle"
          {...attributes}
          {...listeners}
          style={{ cursor: 'grab' }}
        >
          <IconGripVertical size={16} />
        </ActionIcon>
      </Table.Td>
      <Table.Td>{link.sort_order}</Table.Td>
      <Table.Td>{link.question.question_code}</Table.Td>
      <Table.Td>{link.question.answer_format_pattern ?? '-'}</Table.Td>
      <Table.Td>
        <Text lineClamp={1} maw={260}>
          {link.question.statement ?? link.question.problem_text1 ?? '-'}
        </Text>
      </Table.Td>
      <Table.Td w={120}>
        <NumberInput
          size="xs"
          decimalScale={3}
          value={link.discrimination ?? ''}
          onChange={(v) =>
            onUpdate(link.question_id, {
              discrimination: v === '' ? null : Number(v),
            })
          }
        />
      </Table.Td>
      <Table.Td w={120}>
        <NumberInput
          size="xs"
          decimalScale={3}
          value={link.difficulty ?? ''}
          onChange={(v) =>
            onUpdate(link.question_id, {
              difficulty: v === '' ? null : Number(v),
            })
          }
        />
      </Table.Td>
      <Table.Td w={120}>
        <NumberInput
          size="xs"
          decimalScale={3}
          value={link.guessing ?? ''}
          onChange={(v) =>
            onUpdate(link.question_id, { guessing: v === '' ? null : Number(v) })
          }
        />
      </Table.Td>
      <Table.Td>
        <Group gap={4} wrap="nowrap">
          <ActionIcon
            variant="light"
            onClick={() => onEdit(link.question)}
            title={t('common.edit')}
          >
            <IconPencil size={14} />
          </ActionIcon>
          <ActionIcon
            variant="light"
            color="red"
            onClick={() => onRemove(link.question_id)}
            title={t('common.delete')}
          >
            <IconTrash size={14} />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  )
}

export default function Step2Questions() {
  const { t } = useTranslation()
  const { survey, reload } = useOutletContext<WizardOutletContext>()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Question | null>(null)

  const sensors = useSensors(useSensor(PointerSensor))

  const linkIds = survey.question_links.map((l) => String(l.question_id))

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const oldIndex = linkIds.indexOf(String(active.id))
    const newIndex = linkIds.indexOf(String(over.id))
    const reordered = arrayMove(survey.question_links, oldIndex, newIndex)
    const items = reordered.map((l, idx) => ({
      question_id: l.question_id,
      sort_order: idx + 1,
    }))
    await reorderSurveyQuestions(survey.id, items)
    await reload()
  }

  const handleAddExisting = async (q: Question) => {
    try {
      await addSurveyQuestion(survey.id, { question_id: q.id })
      notifications.show({ message: t('step2.added'), color: 'green' })
      setPickerOpen(false)
      await reload()
    } catch (err) {
      const status = (err as { status?: number } | null)?.status
      if (status === 409) {
        notifications.show({ message: t('step2.alreadyAdded'), color: 'yellow' })
      } else {
        notifications.show({ message: t('step2.addFailed'), color: 'red' })
      }
    }
  }

  const handleQuestionSaved = async (q: Question) => {
    if (!editing) {
      // 新規作成 → 自動で紐付け
      await addSurveyQuestion(survey.id, { question_id: q.id })
    }
    await reload()
  }

  const handleUpdateLink = async (
    questionId: number,
    body: {
      discrimination?: number | null
      difficulty?: number | null
      guessing?: number | null
    },
  ) => {
    await updateSurveyQuestion(survey.id, questionId, body)
    await reload()
  }

  const handleRemove = async (questionId: number) => {
    await removeSurveyQuestion(survey.id, questionId)
    await reload()
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={3}>
          {t('step2.title')} ({survey.question_links.length}
          {survey.target_question_count
            ? ` / ${survey.target_question_count}`
            : ''}
          )
        </Title>
        <Group>
          <Button
            variant="light"
            leftSection={<IconUserPlus size={16} />}
            onClick={() => setPickerOpen(true)}
          >
            {t('step2.addExisting')}
          </Button>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            {t('step2.addNew')}
          </Button>
        </Group>
      </Group>

      <Card withBorder padding={0}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table verticalSpacing="xs" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w={32} />
                <Table.Th>{t('step2.col.order')}</Table.Th>
                <Table.Th>{t('step2.col.code')}</Table.Th>
                <Table.Th>{t('step2.col.format')}</Table.Th>
                <Table.Th>{t('step2.col.statement')}</Table.Th>
                <Table.Th>{t('step2.col.discrimination')}</Table.Th>
                <Table.Th>{t('step2.col.difficulty')}</Table.Th>
                <Table.Th>{t('step2.col.guessing')}</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              <SortableContext items={linkIds} strategy={verticalListSortingStrategy}>
                {survey.question_links.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={9}>
                      <Text c="dimmed" ta="center" py="md">
                        {t('step2.empty')}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
                {survey.question_links.map((link) => (
                  <SortableRow
                    key={link.question_id}
                    link={link}
                    onUpdate={handleUpdateLink}
                    onRemove={handleRemove}
                    onEdit={(q) => {
                      setEditing(q)
                      setFormOpen(true)
                    }}
                  />
                ))}
              </SortableContext>
            </Table.Tbody>
          </Table>
        </DndContext>
      </Card>

      <QuestionPickerModal
        opened={pickerOpen}
        onClose={() => setPickerOpen(false)}
        excludeIds={survey.question_links.map((l) => l.question_id)}
        onPick={handleAddExisting}
      />
      <QuestionFormModal
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        initial={editing}
        onSaved={handleQuestionSaved}
        subjectFilter={survey.subject}
        subjectCodeFilter={subjectCodeOf(survey.subject, survey.school_kind)}
        gradeIdFilter={gradeIdOf(survey.school_kind, survey.grade)}
        surveyContext={{
          schoolYear: survey.school_year,
          semester: survey.semester,
          schoolKind: survey.school_kind,
          grade: survey.grade,
          subject: survey.subject,
        }}
      />
    </Stack>
  )
}
