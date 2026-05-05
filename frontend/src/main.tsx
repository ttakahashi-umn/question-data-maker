import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import { ModalsProvider } from '@mantine/modals'
import { Notifications } from '@mantine/notifications'
import { BrowserRouter } from 'react-router-dom'

import App from './App'
import './i18n'
import './index.css'

// 説明文 (description) を入力欄の下に表示する共通設定
const inputWrapperOrder = ['label', 'input', 'description', 'error'] as const
const inputDefaults = { defaultProps: { inputWrapperOrder } }

const theme = createTheme({
  fontFamily:
    '"Inter", "Hiragino Sans", "Yu Gothic UI", "Meiryo UI", system-ui, sans-serif',
  primaryColor: 'indigo',
  components: {
    TextInput: inputDefaults,
    NumberInput: inputDefaults,
    Select: inputDefaults,
    Textarea: inputDefaults,
    PasswordInput: inputDefaults,
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <ModalsProvider>
        <Notifications position="top-right" />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ModalsProvider>
    </MantineProvider>
  </StrictMode>,
)
