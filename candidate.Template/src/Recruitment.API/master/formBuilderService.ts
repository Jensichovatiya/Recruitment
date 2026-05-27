import apiClient from '../apiClient'

const formBuilderService = {
  saveForm: async (jobId: number, schema: string) => {
    const response = await apiClient.post('formbuilder/save', { jobId, schema })
    return response.data
  },
  loadForm: async (jobId: number) => {
    const response = await apiClient.get(`formbuilder/load/${jobId}`)
    return response.data
  },
  saveTemplate: async (id: number, name: string, schema: string, jobId: number = 0) => {
    const response = await apiClient.post('formbuilder/save-template', { id, name, schema, jobId })
    return response.data
  },
  getTemplates: async () => {
    const response = await apiClient.get('formbuilder/templates')
    return response.data
  }
}

export default formBuilderService
