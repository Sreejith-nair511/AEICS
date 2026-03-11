import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Borrowers
export const getBorrowers = () => apiClient.get('/api/borrowers')
export const getBorrower = (id: string) => apiClient.get(`/api/borrowers/${id}`)

// Underwriting
export const runUnderwriting = (borrowerId: string) => 
  apiClient.post(`/api/underwriting/${borrowerId}`)

// Stress Testing
export const runStressTest = (borrowerId: string, scenario: {
  revenue_shock: number
  margin_shock: number
  interest_shock: number
}) => apiClient.post(`/api/stress-testing/${borrowerId}`, scenario)

export const runPredefinedScenarios = (borrowerId: string) =>
  apiClient.get(`/api/stress-testing/${borrowerId}/scenarios`)

// Portfolio
export const getPortfolioSummary = () => apiClient.get('/api/portfolio/summary')

// CAM
export const generateCAM = (borrowerId: string) => apiClient.get(`/api/cam/${borrowerId}`)
