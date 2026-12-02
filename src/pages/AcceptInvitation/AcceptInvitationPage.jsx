import { useState, useEffect } from 'react'
import Api from 'Services/api.js'
import Routes from 'Services/routes.js'
import {
  Button,
  Card,
  Field,
  Input,
  Text,
} from '@fluentui/react-components'
import { useNavigate, useSearchParams } from 'react-router'
import { useToastService } from 'Services/ToastService.jsx'
import './AcceptInvitationPage.css'

function AcceptInvitationPage() {
  const { showToast } = useToastService()
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [passwordsDoNotMatch, setPasswordsDoNotMatch] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const invitationToken = searchParams.get('invitation_token').split(' ').join('+')
  const validateInvitationToken = () => {
    const params = new URLSearchParams({ invitation_token: invitationToken })
    Api.get(`${Routes.employeeInvitation}/accept?${params.toString()}`).then(response => {
      if(!response.valid_resource) {
        navigate('/login')
        showToast('Invalid or expired invitation token. Please request a new invitation.', 'error')
      }
    })
  }

  useEffect(() => {
    validateInvitationToken()
  }, [invitationToken])

  async function handleSubmit(event) {
    event.preventDefault()

    if (password !== passwordConfirmation) {
      setPasswordsDoNotMatch(true)
      showToast('Passwords do not match.', 'error')
      return
    }

    if (!invitationToken) {
      showToast('This invitation link is invalid or missing its token.', 'error')
      return
    }

    setPasswordsDoNotMatch(false)
    setIsSubmitting(true)

    try {
      await Api.put(Routes.employeeInvitation, {
        employee: {
          invitation_token: invitationToken,
          password: password,
          password_confirmation: passwordConfirmation,
        },
      }).then((response) => {
        showToast('Invitation accepted successfully. Please log in.', 'success')
        navigate('/login')
      }).catch((_error) => {
        showToast('Failed to accept invitation. Please verify your invitation link and try again.', 'error')
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="authentication-card">
      <div className="authentication-heading">
        <Text as="h1" size={500} weight="semibold">
          Accept Invitation
        </Text>
        <Text as="p" className="accept-invitation-copy" size={300}>
          Create a password to finish setting up your account.
        </Text>
      </div>
      <form className="authentication-form" onSubmit={handleSubmit}>
        <Field label="Password" required>
          <Input
            autoComplete="new-password"
            name="password"
            placeholder="Enter your password"
            required
            type="password"
            value={password}
            onChange={(event) => {
              const nextPassword = event.target.value
              setPassword(nextPassword)
              setPasswordsDoNotMatch(
                Boolean(passwordConfirmation) && nextPassword !== passwordConfirmation,
              )
            }}
          />
        </Field>
        <Field
          label="Confirm Password"
          required
          validationMessage={passwordsDoNotMatch ? 'Passwords do not match.' : undefined}
          validationState={passwordsDoNotMatch ? 'error' : 'none'}
        >
          <Input
            autoComplete="new-password"
            name="passwordConfirmation"
            placeholder="Confirm your password"
            required
            type="password"
            value={passwordConfirmation}
            onChange={(event) => {
              const nextConfirmation = event.target.value
              setPasswordConfirmation(nextConfirmation)
              setPasswordsDoNotMatch(
                Boolean(nextConfirmation) && password !== nextConfirmation,
              )
            }}
          />
        </Field>
        <Button appearance="primary" disabled={isSubmitting} type="submit">
          Accept Invitation
        </Button>
      </form>
    </Card>
  )
}

export default AcceptInvitationPage
