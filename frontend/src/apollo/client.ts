import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_API_URL,
})

const authLink = setContext((_: unknown, prevContext: Record<string, any>) => {
  const token = localStorage.getItem('jwt_token')
  return {
    headers: {
      ...prevContext['headers'],
      authorization: token ? `JWT ${token}` : '',
    },
  }
})

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
})

export default client