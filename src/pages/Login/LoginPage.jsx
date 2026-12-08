import {
  Button,
  Card,
  Field,
  Input,
  Link,
  Text,
} from '@fluentui/react-components'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/useAuth.js'
import { getCurrentEmployeeRecord } from 'Services/currentEmployee.js'
import { useToastService } from 'Services/ToastService.jsx'
import './LoginPage.css'

function LoginPage() {
  const { currentEmployee, isAuthenticated, login } = useAuth()
  const { showToast } = useToastService()
  const navigate = useNavigate()
  const location = useLocation()
  const [errorMessage, setErrorMessage] = useState(location.state?.message ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    const employee = getCurrentEmployeeRecord(currentEmployee)
    console.log('employee', employee)
    return (
      <Navigate
        to={employee?.is_full_admin === true ? '/employees' : '/me'}
        replace
      />
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      const signedInEmployee = await login({
        email: formData.get('email'),
        password: formData.get('password'),
      })
      const employee = getCurrentEmployeeRecord(signedInEmployee)
      showToast('Login successful', 'success')
      navigate(
        employee?.is_full_admin === true ? '/employees' : '/me',
        { replace: true },
      )
    } catch {
      showToast(
        'Unable to log in. Please check your credentials and try again.',
        'error',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="authentication-card">
      <div className="authentication-heading">
        <Text as="h1" id="login-title" size={500} weight="semibold">
          Log in to your account
        </Text>
      </div>
      {errorMessage && (
        <Text className="login-error" role="alert">
          {errorMessage}
        </Text>
      )}
      <form className="authentication-form" onSubmit={handleSubmit}>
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
        <Link className="login-forgot-link" href="/forgot_password">
          Forgot Password?
        </Link>
        <Button appearance="primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Logging In...' : 'Log In'}
        </Button>
      </form>
    </Card>
  )
}

export default LoginPage
