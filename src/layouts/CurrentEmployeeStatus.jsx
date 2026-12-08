import {
  Button,
  Spinner,
  Text,
} from '@fluentui/react-components'

export default function CurrentEmployeeStatus({
  status,
  message,
  onRetry,
}) {
  if (status === 'idle' || status === 'loading') {
    return (
      <div className="current-employee-status" role="status">
        <Spinner label="Loading your account..." />
      </div>
    )
  }

  return (
    <div className="current-employee-status" role="alert">
      <Text>
        {message ||
          (status === 'succeeded'
          ? 'The current employee response did not contain an employee record.'
          : 'Unable to load your employee record.')}
      </Text>
      <Button onClick={onRetry}>Retry</Button>
    </div>
  )
}
