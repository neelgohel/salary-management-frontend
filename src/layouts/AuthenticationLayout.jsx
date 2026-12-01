import { Text } from '@fluentui/react-components'
import { Outlet } from 'react-router'
import './AuthenticationLayout.css'

function AuthenticationLayout() {
  return (
    <main className="authentication-page">
      <section className="authentication-shell">
        <Text className="authentication-brand" size={600} weight="bold">
          SM
        </Text>
        <Outlet />
      </section>
    </main>
  )
}

export default AuthenticationLayout
