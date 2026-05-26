import { useState, useEffect } from 'react'

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return ''
}

export function useDynamicCandidateId() {
  const [candidateId, setCandidateId] = useState<string>(getDynamicCandidateId())

  useEffect(() => {
    if (!candidateId) {
      fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetAll`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data && data.data.length > 0) {
            const firstId = (data.data[0].candidateID || data.data[0].candidateId)?.toString()
            if (firstId) {
              window.localStorage.setItem('candidateId', firstId)
              setCandidateId(firstId)
            }
          }
        })
        .catch(err => console.error('Failed to dynamically fetch candidate:', err))
    }
  }, [candidateId])

  return candidateId
}
