import { Select } from '@mantine/core'
import { useTranslation } from 'react-i18next'

import {
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../i18n'

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  const current = (SUPPORTED_LANGUAGES.find((l) => i18n.language?.startsWith(l)) ??
    'ja') as SupportedLanguage
  return (
    <Select
      size="xs"
      w={140}
      aria-label={t('common.language')}
      data={SUPPORTED_LANGUAGES.map((l) => ({
        value: l,
        label: LANGUAGE_LABELS[l],
      }))}
      value={current}
      onChange={(val) => {
        if (val) void i18n.changeLanguage(val)
      }}
    />
  )
}
