import { useCallback } from 'react'
import {
  Toast,
  ToastTitle,
  useToastController,
} from '@fluentui/react-components'

export const APP_TOASTER_ID = 'app-toaster'

export function useToastService() {
  const { dispatchToast } = useToastController(APP_TOASTER_ID)

  const showToast = useCallback((message, intent = 'info') => {
    dispatchToast(
      <Toast>
        <ToastTitle>{message}</ToastTitle>
      </Toast>,
      { intent },
    )
  }, [dispatchToast])

  return { showToast }
}
