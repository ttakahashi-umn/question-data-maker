import { Badge, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { IconChartBar, IconBrain } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

interface KindCardProps {
  title: string
  description: string
  icon: React.ReactNode
  disabled?: boolean
  badge?: string
  onClick?: () => void
}

function KindCard({ title, description, icon, disabled, badge, onClick }: KindCardProps) {
  return (
    <Card
      withBorder
      padding="xl"
      radius="md"
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
      }}
      onClick={disabled ? undefined : onClick}
    >
      <Stack gap="sm" align="center" ta="center">
        {icon}
        <Group gap="xs" justify="center">
          <Title order={3}>{title}</Title>
          {badge && <Badge color="gray">{badge}</Badge>}
        </Group>
        <Text c="dimmed" size="sm">
          {description}
        </Text>
      </Stack>
    </Card>
  )
}

export default function SurveyKindPicker() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  return (
    <Stack gap="lg" p="md">
      <Stack gap={4}>
        <Title order={2}>{t('kindPicker.title')}</Title>
        <Text c="dimmed" size="sm">
          {t('kindPicker.subtitle')}
        </Text>
      </Stack>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" maw={720}>
        <KindCard
          title={t('kindPicker.academic.title')}
          description={t('kindPicker.academic.desc')}
          icon={<IconChartBar size={48} stroke={1.4} />}
          onClick={() => navigate('/surveys/new/academic')}
        />
        <KindCard
          title={t('kindPicker.awareness.title')}
          description={t('kindPicker.awareness.desc')}
          icon={<IconBrain size={48} stroke={1.4} />}
          disabled
          badge={t('kindPicker.awareness.badge')}
        />
      </SimpleGrid>
    </Stack>
  )
}
