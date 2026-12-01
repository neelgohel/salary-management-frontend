import {
  FluentProvider,
  Toaster,
  webLightTheme,
} from '@fluentui/react-components'
import { RouterProvider } from 'react-router'
import './App.css'
import { AuthProvider } from './context/AuthContext.jsx'
import { router } from './routes.jsx'
import { APP_TOASTER_ID } from './services/ToastService.jsx'

function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <AuthProvider>
        <Toaster toasterId={APP_TOASTER_ID} position="top-end" />
        <RouterProvider router={router} />
      </AuthProvider>
    </FluentProvider>
  )
}

export default App
