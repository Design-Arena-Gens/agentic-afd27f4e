'use client'

import { useEffect, useState } from 'react'
import { storage } from './utils/storage'
import { User } from './types'
import LoginScreen from './components/LoginScreen'
import Dashboard from './components/Dashboard'
import { checkDailyReminders } from './utils/notifications'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = storage.getUser()
    setUser(currentUser)
    setLoading(false)

    if (currentUser) {
      checkDailyReminders()
    }
  }, [])

  const handleLogin = (user: User) => {
    storage.setUser(user)
    setUser(user)
    checkDailyReminders()
  }

  const handleLogout = () => {
    storage.removeUser()
    setUser(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />
  }

  return <Dashboard user={user} onLogout={handleLogout} />
}
