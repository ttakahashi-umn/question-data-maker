import { AppShell, Group, Text, Anchor, Box } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { Routes, Route, Link, Navigate } from 'react-router-dom'

import LanguageSwitcher from './components/LanguageSwitcher'
import SurveyListPage from './pages/SurveyListPage'
import SurveyKindPicker from './pages/SurveyKindPicker'
import WizardLayout from './pages/wizard/WizardLayout'
import Step1Meta from './pages/wizard/Step1Meta'
import Step2Questions from './pages/wizard/Step2Questions'
import Step3Targets from './pages/wizard/Step3Targets'
import Step4Review from './pages/wizard/Step4Review'

function App() {
  const { t } = useTranslation()
  return (
    <AppShell header={{ height: 56 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Anchor component={Link} to="/" underline="never" c="dark.9" fw={700}>
            <Text size="lg">{t('app.title')}</Text>
          </Anchor>
          <Group gap="md">
            <Text size="xs" c="dimmed">
              {t('app.subtitle')}
            </Text>
            <LanguageSwitcher />
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Main>
        <Box maw={1200} mx="auto">
          <Routes>
            <Route path="/" element={<SurveyListPage />} />
            <Route path="/surveys/new" element={<SurveyKindPicker />} />
            <Route path="/surveys/new/academic" element={<Step1Meta />} />
            <Route path="/surveys/:id" element={<WizardLayout />}>
              <Route index element={<Navigate to="meta" replace />} />
              <Route path="meta" element={<Step1Meta />} />
              <Route path="questions" element={<Step2Questions />} />
              <Route path="targets" element={<Step3Targets />} />
              <Route path="review" element={<Step4Review />} />
            </Route>
          </Routes>
        </Box>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
