export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface StudyDocument {
  id: string
  userId: string
  title: string
  fileName: string
  uploadDate: string
  totalPages: number
  extractedText: string
  keyConcepts: KeyConcept[]
  studyPlan?: StudyPlan
}

export interface KeyConcept {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  estimatedTime: number // in minutes
}

export interface StudyPlan {
  id: string
  documentId: string
  startDate: string
  endDate: string
  totalDays: number
  dailyGoals: DailyGoal[]
  completionPercentage: number
}

export interface DailyGoal {
  id: string
  date: string
  dayNumber: number
  concepts: string[] // KeyConcept IDs
  estimatedTime: number // in minutes
  completed: boolean
  completedAt?: string
}

export interface ProgressStats {
  totalConcepts: number
  completedConcepts: number
  totalStudyTime: number
  currentStreak: number
  completionRate: number
}

export interface Notification {
  id: string
  title: string
  message: string
  date: string
  read: boolean
}
