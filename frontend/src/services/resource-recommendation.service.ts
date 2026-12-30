/** SOP-AI-004: gọi API gợi ý nhân sự cho một Task. */
import { api } from '@/services/api'
import type {
  ResourceRecommendationJobStatus,
  ResourceRecommendationResult,
} from '@/types/resource-recommendation.types'

export interface ResourceRecommendationJobResponse {
  job_id: string
  status: ResourceRecommendationJobStatus
  message: string
}

export interface ResourceRecommendationResultResponse {
  job_id: string
  status: ResourceRecommendationJobStatus
  result: ResourceRecommendationResult | null
  error: string | null
}

export const resourceRecommendationService = {
  async requestResourceRecommendation(taskId: number): Promise<ResourceRecommendationJobResponse> {
    const { data } = await api.post<ResourceRecommendationJobResponse>('/ai/resource-recommendation', {
      task_id: taskId,
    })
    return data
  },

  async getJob(jobId: string, signal?: AbortSignal): Promise<ResourceRecommendationResultResponse> {
    const { data } = await api.get<ResourceRecommendationResultResponse>(`/ai/jobs/${jobId}`, { signal })
    return data
  },
}
