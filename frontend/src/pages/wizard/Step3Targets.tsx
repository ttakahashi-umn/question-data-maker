import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Group,
  NumberInput,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { IconDeviceFloppy } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router-dom'

import { listAreas } from '../../api/master'
import type { MasterArea } from '../../api/master'
import {
  replaceAreaTargets,
  replacePerspectiveTargets,
} from '../../api/surveys'
import { subjectCodeOf } from '../../lib/masterCodes'
import type { AreaTarget, PerspectiveTarget } from '../../types'
import type { WizardOutletContext } from './WizardLayout'


interface RowState {
  id: string
  label: string
  value: number | ''
}

const uniqueIds = (xs: (string | null | undefined)[]): string[] =>
  Array.from(new Set(xs.filter((x): x is string => Boolean(x)))).sort()

export default function Step3Targets() {
  const { t } = useTranslation()
  const { survey, reload } = useOutletContext<WizardOutletContext>()
  const PERSPECTIVE_LABEL: Record<string, string> = {
    '1': t('question.options.perspective1').replace(/\s*\(\d+\)$/, ''),
    '2': t('question.options.perspective2').replace(/\s*\(\d+\)$/, ''),
  }
  const [areaMaster, setAreaMaster] = useState<MasterArea[]>([])
  const [persRows, setPersRows] = useState<RowState[]>([])
  const [areaRows, setAreaRows] = useState<RowState[]>([])

  // 親調査の subject_code から領域マスタを取得 (名称付き表示用)
  const subjectCode = useMemo(
    () => subjectCodeOf(survey.subject, survey.school_kind),
    [survey.subject, survey.school_kind],
  )
  useEffect(() => {
    if (!subjectCode) {
      setAreaMaster([])
      return
    }
    void listAreas({ subject_code: subjectCode }).then(setAreaMaster)
  }, [subjectCode])

  // 問題から perspective_id / area_id を集計
  const perspectiveIds = useMemo(
    () =>
      uniqueIds(survey.question_links.map((l) => l.question.perspective_id)),
    [survey.question_links],
  )
  const areaIds = useMemo(
    () => uniqueIds(survey.question_links.map((l) => l.question.area_id)),
    [survey.question_links],
  )

  // 既存ターゲットの値をマージ (新規ID は default '')
  useEffect(() => {
    const persValMap = new Map(
      survey.perspective_targets.map((t) => [t.perspective_id, t.target_value]),
    )
    setPersRows(
      perspectiveIds.map((id) => ({
        id,
        label: PERSPECTIVE_LABEL[id] ?? '',
        value: persValMap.get(id) ?? 50,
      })),
    )
  }, [perspectiveIds, survey.perspective_targets])

  useEffect(() => {
    const areaValMap = new Map(
      survey.area_targets.map((t) => [t.area_id, t.target_value]),
    )
    const nameMap = new Map(areaMaster.map((a) => [a.area_id, a.area_name]))
    setAreaRows(
      areaIds.map((id) => ({
        id,
        label: nameMap.get(id) ?? '',
        value: areaValMap.get(id) ?? 50,
      })),
    )
  }, [areaIds, survey.area_targets, areaMaster])

  const updateValue = (
    rows: RowState[],
    setRows: (r: RowState[]) => void,
    idx: number,
    value: number | '',
  ) => setRows(rows.map((r, i) => (i === idx ? { ...r, value } : r)))

  const savePerspective = async () => {
    const items: PerspectiveTarget[] = persRows
      .filter((r) => r.value !== '')
      .map((r) => ({ perspective_id: r.id, target_value: Number(r.value) }))
    await replacePerspectiveTargets(survey.id, items)
    await reload()
    notifications.show({ message: t('step3.savedPerspective'), color: 'green' })
  }
  const saveArea = async () => {
    const items: AreaTarget[] = areaRows
      .filter((r) => r.value !== '')
      .map((r) => ({ area_id: r.id, target_value: Number(r.value) }))
    await replaceAreaTargets(survey.id, items)
    await reload()
    notifications.show({ message: t('step3.savedArea'), color: 'green' })
  }

  const renderTable = (
    title: string,
    idHeader: string,
    rows: RowState[],
    setRows: (r: RowState[]) => void,
    onSave: () => void,
    emptyMessage: string,
  ) => {
    const allFilled = rows.length > 0 && rows.every((r) => r.value !== '')
    return (
      <Card withBorder>
        <Group justify="space-between" mb="sm">
          <Group gap="xs">
            <Title order={4}>{title}</Title>
            <Badge color={allFilled ? 'green' : 'orange'} variant="light">
              {rows.filter((r) => r.value !== '').length} / {rows.length}
            </Badge>
          </Group>
          <Button
            leftSection={<IconDeviceFloppy size={16} />}
            disabled={rows.length === 0}
            onClick={onSave}
          >
            {t('common.save')}
          </Button>
        </Group>
        <Text size="xs" c="dimmed" mb="xs">
          {t('step3.hint')}
        </Text>
        <Table verticalSpacing="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={320}>{idHeader}</Table.Th>
              <Table.Th w={200}>{t('step3.valueCol')}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={2}>
                  <Text c="dimmed" ta="center" py="sm">
                    {emptyMessage}
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
            {rows.map((r, idx) => (
              <Table.Tr key={r.id}>
                <Table.Td>
                  <Text fw={500}>
                    {r.label ? `${r.label} (${r.id})` : r.id}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <NumberInput
                    size="xs"
                    min={0}
                    max={100}
                    decimalScale={1}
                    clampBehavior="strict"
                    value={r.value}
                    onChange={(v) =>
                      updateValue(rows, setRows, idx, v === '' ? '' : Number(v))
                    }
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    )
  }

  return (
    <Stack gap="md">
      <Title order={3}>{t('step3.title')}</Title>
      {renderTable(
        t('step3.perspective'),
        t('step3.perspectiveCol'),
        persRows,
        setPersRows,
        savePerspective,
        t('step3.emptyPerspective'),
      )}
      {renderTable(
        t('step3.area'),
        t('step3.areaCol'),
        areaRows,
        setAreaRows,
        saveArea,
        t('step3.emptyArea'),
      )}
    </Stack>
  )
}
