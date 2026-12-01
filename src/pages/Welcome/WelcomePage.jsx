import { Text } from '@fluentui/react-components'
import './WelcomePage.css'

function WelcomePage({ title }) {
  return (
    <div className="welcome-message">
      <Text as="h1" size={900} weight="semibold">
        Welcome to {title}
      </Text>
    </div>
  )
}

export default WelcomePage
