import type { Notification as NotificationType } from '../types'
import { nanoid } from 'nanoid'
import { storage } from './storage'

export function createNotification(title: string, message: string): NotificationType {
  const notification: NotificationType = {
    id: nanoid(),
    title,
    message,
    date: new Date().toISOString(),
    read: false,
  }

  storage.addNotification(notification)
  return notification
}

export function scheduleStudyReminder(date: string, conceptCount: number): void {
  // In a real app, this would use push notifications or service workers
  // For demo purposes, we'll create a notification
  const notification = createNotification(
    'Study Reminder',
    `You have ${conceptCount} concept${conceptCount > 1 ? 's' : ''} to study today!`
  )

  // Request notification permission
  if (typeof window !== 'undefined' && 'Notification' in window) {
    const BrowserNotification = window.Notification
    if (BrowserNotification.permission === 'granted') {
      showBrowserNotification(notification.title, notification.message)
    } else if (BrowserNotification.permission !== 'denied') {
      BrowserNotification.requestPermission().then(permission => {
        if (permission === 'granted') {
          showBrowserNotification(notification.title, notification.message)
        }
      })
    }
  }
}

function showBrowserNotification(title: string, body: string): void {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    const BrowserNotification = window.Notification
    if (BrowserNotification.permission === 'granted') {
      new BrowserNotification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
      })
    }
  }
}

export function checkDailyReminders(): void {
  const documents = storage.getDocuments()
  const today = new Date().toISOString().split('T')[0]

  documents.forEach(doc => {
    if (doc.studyPlan) {
      const todayGoal = doc.studyPlan.dailyGoals.find(g => g.date === today && !g.completed)
      if (todayGoal) {
        scheduleStudyReminder(today, todayGoal.concepts.length)
      }
    }
  })
}
