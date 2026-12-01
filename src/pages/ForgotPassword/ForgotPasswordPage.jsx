import { useState } from 'react'
import Api from 'Services/Api.js'
import Routes from 'Services/Routes.js'
import { useNavigate } from 'react-router'
import {
  Button,
  Card,
  Field,
  Input,
  Link,
  Text,
} from '@fluentui/react-components'
import { useToastService } from 'Services/ToastService.jsx'
import './ForgotPasswordPage.css'


function ForgotPasswordPage() {
  const { showToast } = useToastService()
  const [email, setEmail] = useState('')
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    const password_params = {
      employee: {
        email: email,
      },
    }
    Api.post(Routes.employeePassword, password_params).then((response) => {
      navigate('/login')
      showToast('Password recovery email sent successfully.', 'success')
    }).catch((error) => {
      showToast('Failed to send password recovery email. Please try again.', 'error')
    })
  }

  return (
    <Card className="authentication-card">
      <div className="authentication-heading">
        <Text as="h1" size={500} weight="semibold">
          Forgot Password?
        </Text>
        <Text as="p" className="forgot-password-copy" size={300}>
          Enter your email address to request password recovery.
        </Text>
      </div>
      <form className="authentication-form" onSubmit={handleSubmit}>
        <Field label="E-Mail" required>
          <Input
            autoComplete="email"
            name="email"
            placeholder="name@example.com"
            required
            type="email"
            onChange={(e) => setEmail(e.target.value)}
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

export default ForgotPasswordPage
