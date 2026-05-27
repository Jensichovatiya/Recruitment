import { useAuth } from './use-auth'

export function useDynamicCandidateId(): string {
  const { user } = useAuth()
  
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const queryId = params.get('candidateId')
    if (queryId && queryId !== 'true' && queryId !== 'false' && queryId !== 'null' && queryId !== 'undefined') {
      return queryId
    }
  }

  return user?.userId?.toString() || ''
}

