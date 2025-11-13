'use client'

import type { User, StudyDocument, Notification } from '../types'

const STORAGE_KEYS = {
  USER: 'self_study_user',
  DOCUMENTS: 'self_study_documents',
  NOTIFICATIONS: 'self_study_notifications',
}

export const storage = {
  // User operations
  getUser(): User | null {
    if (typeof window === 'undefined') return null
    const data = localStorage.getItem(STORAGE_KEYS.USER)
    return data ? JSON.parse(data) : null
  },

  setUser(user: User): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
  },

  removeUser(): void {
    localStorage.removeItem(STORAGE_KEYS.USER)
  },

  // Document operations
  getDocuments(): StudyDocument[] {
    if (typeof window === 'undefined') return []
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS)
    return data ? JSON.parse(data) : []
  },

  setDocuments(documents: StudyDocument[]): void {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents))
  },

  addDocument(document: StudyDocument): void {
    const documents = this.getDocuments()
    documents.push(document)
    this.setDocuments(documents)
  },

  updateDocument(documentId: string, updates: Partial<StudyDocument>): void {
    const documents = this.getDocuments()
    const index = documents.findIndex(d => d.id === documentId)
    if (index !== -1) {
      documents[index] = { ...documents[index], ...updates }
      this.setDocuments(documents)
    }
  },

  deleteDocument(documentId: string): void {
    const documents = this.getDocuments().filter(d => d.id !== documentId)
    this.setDocuments(documents)
  },

  getDocument(documentId: string): StudyDocument | null {
    const documents = this.getDocuments()
    return documents.find(d => d.id === documentId) || null
  },

  // Notification operations
  getNotifications(): Notification[] {
    if (typeof window === 'undefined') return []
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)
    return data ? JSON.parse(data) : []
  },

  setNotifications(notifications: Notification[]): void {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications))
  },

  addNotification(notification: Notification): void {
    const notifications = this.getNotifications()
    notifications.unshift(notification)
    this.setNotifications(notifications)
  },

  markNotificationRead(notificationId: string): void {
    const notifications = this.getNotifications()
    const index = notifications.findIndex(n => n.id === notificationId)
    if (index !== -1) {
      notifications[index].read = true
      this.setNotifications(notifications)
    }
  },
}
