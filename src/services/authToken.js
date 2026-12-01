const ACCESS_TOKEN_COOKIE = 'access_token'

export function getAccessToken() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${ACCESS_TOKEN_COOKIE}=`))

  return cookie
    ? decodeURIComponent(cookie.slice(ACCESS_TOKEN_COOKIE.length + 1))
    : null
}

export function saveAccessToken(token) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${ACCESS_TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; SameSite=Lax${secure}`
}

export function clearAccessToken() {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${ACCESS_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`
}

export function getAuthorizationHeader(token) {
  return /^Bearer\s/i.test(token) ? token : `Bearer ${token}`
}
