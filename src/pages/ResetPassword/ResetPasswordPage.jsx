import { useState, useEffect } from 'react'
import Api from 'Services/Api.js'
import Routes from 'Services/Routes.js'
import { useNavigate, useSearchParams } from 'react-router'
import {
  Button,
  Card,
  Field,
  Input,
  Link,
  Text,
} from '@fluentui/react-components'
import { useToastService } from 'Services/ToastService.jsx'
import './ResetPasswordPage.css'

function ResetPasswordPage() {
  const { showToast } = useToastService()
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [passwordsDoNotMatch, setPasswordsDoNotMatch] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const resetPasswordToken = searchParams.get('reset_password_token')

  const validateResetPasswordToken = () => {
    Api.get(`${Routes.employeePassword}/edit?reset_password_token=${resetPasswordToken}`).then(response => {
      if(!response.valid_resource) {
        navigate('/login')
        showToast('Invalid or expired reset password token. Please request a new password reset.', 'error')
      }
    })
  }

  useEffect(() => {
    validateResetPasswordToken()
  }, [resetPasswordToken])

  function handleSubmit(event) {
    event.preventDefault()

    if (password !== passwordConfirmation) {
      setPasswordsDoNotMatch(true)
      showToast('Passwords do not match.', 'error')
      return
    }

    setPasswordsDoNotMatch(false)
    const password_params = {
      employee: {
        password: password,
        password_confirmation: passwordConfirmation,
        reset_password_token: resetPasswordToken,
      },
    }
    Api.put(Routes.employeePassword, password_params).then((response) => {
      showToast('Password reset successfully. Please log in with your new password.', 'success')
      navigate('/login')
    }).catch((error) => {
      showToast('Failed to reset password. Please try again.', 'error')
    })
  }

  return (
    <Card className="authentication-card">
      <div className="authentication-heading">
        <Text as="h1" size={500} weight="semibold">
          Reset Password
        </Text>
        <Text as="p" className="reset-password-copy" size={300}>
          Enter and confirm your new password.
        </Text>
      </div>
      <form className="authentication-form" onSubmit={handleSubmit}>
        <Field label="Password" required>
          <Input
            autoComplete="new-password"
            name="password"
            placeholder="Enter your new password"
            required
            type="password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field
          label="Confirm Password"
          required
          onChange={(e) => setPasswordConfirmation(e.target.value)}
          validationMessage={
            passwordsDoNotMatch ? 'Passwords do not match.' : undefined
          }
          validationState={passwordsDoNotMatch ? 'error' : 'none'}
        >
          <Input
            autoComplete="new-password"
            name="passwordConfirmation"
            placeholder="Confirm your new password"
            required
            type="password"
          />
        </Field>
        <Button appearance="primary" type="submit">
          Submit
        </Button>
      </form>
      <Link className="authentication-return-link" href="/login">
        Back to Log In
      </Link>
    </Card>
  )
}

export default ResetPasswordPage
