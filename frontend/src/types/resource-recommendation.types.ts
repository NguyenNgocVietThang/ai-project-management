/** SOP-AI-004: kiểu dữ liệu cho tính năng gợi ý nhân sự cho một Task (chỉ tham khảo). */

export type ResourceRecommendationJobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

/** Chỉ số thô (không AI) của một ứng viên, do server tính. */
export interface ResourceCandidate {
  user_id: number
  full_name: string
  skills: string[]
  hourly_rate: number | null
  current_workload_hours: number
  on_leave: boolean
}

/** Phần xếp hạng do AI sinh ra cho một ứng viên. */
export interface ResourceRecommendationItem {
  user_id: number
  rank: number
  reason: string
  fit_score: number
}

/** Dữ liệu hiển thị đã gộp: chỉ số thô và phần xếp hạng của AI. */
export type ResourceRecommendationDisplayItem = ResourceCandidate & ResourceRecommendationItem

export interface ResourceRecommendationResult {
  summary: string
  recommendations: ResourceRecommendationDisplayItem[]
}
