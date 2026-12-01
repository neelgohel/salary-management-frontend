import { Text } from '@fluentui/react-components'
import { Link } from 'react-router'
import './NotFoundPage.css'

function NotFoundPage() {
  return (
    <main className="not-found">
      <Text as="h1" size={900} weight="semibold">
        Page not found
      </Text>
      <Text as="p" size={400}>
        The page you are looking for does not exist.
      </Text>
      <Link className="not-found-link" to="/">
        Go to Home
      </Link>
    </main>
  )
}

export default NotFoundPage
