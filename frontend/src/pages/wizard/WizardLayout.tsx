import { useEffect, useState } from 'react'
import { Stack, Stepper, Card, Button, Group } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'

import { getSurvey } from '../../api/surveys'
import type { SurveyDetail } from '../../types'

const STEP_PATHS = ['meta', 'questions', 'targets', 'review'] as const

export interface WizardOutletContext {
  survey: SurveyDetail
  reload: () => Promise<void>
}

export default function WizardLayout() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [survey, setSurvey] = useState<SurveyDetail | null>(null)

  const surveyId = Number(id)

  const reload = async () => {
    if (!surveyId) return
    const s = await getSurvey(surveyId)
    setSurvey(s)
  }

  useEffect(() => {
    void reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surveyId])

  const currentStepPath = location.pathname.split('/').pop() ?? 'meta'
  const activeStep = Math.max(
    0,
    STEP_PATHS.findIndex((s) => s === currentStepPath),
  )

  const goStep = (idx: number) => {
    if (idx < 0 || idx >= STEP_PATHS.length) return
    navigate(`/surveys/${surveyId}/${STEP_PATHS[idx]}`)
  }

  if (!survey) return null

  return (
    <Stack gap="md" p="md">
      <Stepper
        active={activeStep}
        onStepClick={goStep}
        size="sm"
        allowNextStepsSelect
      >
        {STEP_PATHS.map((path) => (
          <Stepper.Step
            key={path}
            label={t(`wizard.step.${path}`)}
            description={t(`wizard.step.${path}Desc`)}
          />
        ))}
      </Stepper>

      <Card withBorder>
        <Outlet
          context={{ survey, reload } satisfies WizardOutletContext}
        />
      </Card>

      <Group justify="space-between">
        <Button
          variant="default"
          disabled={activeStep === 0}
          onClick={() => goStep(activeStep - 1)}
        >
          {t('common.back')}
        </Button>
        <Button
          disabled={activeStep === STEP_PATHS.length - 1}
          onClick={() => goStep(activeStep + 1)}
        >
          {t('common.next')}
        </Button>
      </Group>
    </Stack>
  )
}
