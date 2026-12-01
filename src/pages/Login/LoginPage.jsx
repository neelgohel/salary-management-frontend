import {
  Button,
  Card,
  Field,
  Input,
  Text,
} from '@fluentui/react-components'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/useAuth.js'
import { useToastService } from 'Services/ToastService.jsx'
import './LoginPage.css'

function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const { showToast } = useToastService()
  const navigate = useNavigate()
  const location = useLocation()
  const [errorMessage, setErrorMessage] = useState(location.state?.message ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/countries" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      await login({
        email: formData.get('email'),
        password: formData.get('password'),
      })
      showToast('Login successful', 'success')
      navigate('/countries', { replace: true })
    } catch (error) {
      console.log('Login error:', error)
      showToast(
        'Unable to log in. Please check your credentials and try again.',
        'error',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-shell" aria-labelledby="login-title">
        <Text className="login-brand" size={600} weight="bold">
          SM
        </Text>
        <Card className="login-card">
          <div className="login-heading">
            <Text as="p" size={400}>
              Log in to your account
            </Text>
          </div>
          {errorMessage && (
            <Text className="login-error" role="alert">
              {errorMessage}
            </Text>
          )}
          <form className="login-form" onSubmit={handleSubmit}>
            <Field label="E-Mail" required>
              <Input
                autoComplete="email"
                disabled={isSubmitting}
                name="email"
                placeholder="name@example.com"
                required
                type="email"
              />
            </Field>
            <Field label="Password" required>
              <Input
                autoComplete="current-password"
                disabled={isSubmitting}
                name="password"
                placeholder="Enter your password"
                required
                type="password"
              />
            </Field>
            <Button appearance="primary" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Logging In...' : 'Log In'}
            </Button>
          </form>
        </Card>
      </section>
    </main>
  )
}

export default LoginPage
