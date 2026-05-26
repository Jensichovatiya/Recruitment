import apiClient from '../apiClient'

const scoreCardService = {
  saveScoreCard: async (jobId: number, schema: string) => {
    const response = await apiClient.post('ScoreCard/save', { jobId, scoreCardSchema: schema })
    return response.data
  },
  loadScoreCard: async (jobId: number) => {
    const response = await apiClient.get(`ScoreCard/load/${jobId}`)
    return response.data
  }
}

export default scoreCardService
