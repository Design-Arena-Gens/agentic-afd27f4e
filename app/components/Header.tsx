'use client'

import { User, Moon, Sun, LogOut, BarChart3, BookOpen } from 'lucide-react'
import { useTheme } from '../providers/ThemeProvider'
import { User as UserType } from '../types'

interface HeaderProps {
  user: UserType
  onLogout: () => void
  activeView: 'documents' | 'progress'
  onViewChange: (view: 'documents' | 'progress') => void
}

export default function Header({ user, onLogout, activeView, onViewChange }: HeaderProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="bg-white dark:bg-slate-800 shadow-md">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-primary-500 rounded-lg p-2">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Self Study
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Welcome back, {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="hidden sm:flex bg-gray-100 dark:bg-slate-700 rounded-lg p-1">
              <button
                onClick={() => onViewChange('documents')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeView === 'documents'
                    ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 inline mr-2" />
                Documents
              </button>
              <button
                onClick={() => onViewChange('progress')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeView === 'progress'
                    ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-4 h-4 inline mr-2" />
                Progress
              </button>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
              )}
            </button>

            <button
              onClick={onLogout}
              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            </button>
          </div>
        </div>

        <div className="sm:hidden flex justify-center mt-4 bg-gray-100 dark:bg-slate-700 rounded-lg p-1">
          <button
            onClick={() => onViewChange('documents')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeView === 'documents'
                ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="w-4 h-4 inline mr-2" />
            Documents
          </button>
          <button
            onClick={() => onViewChange('progress')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeView === 'progress'
                ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Progress
          </button>
        </div>
      </div>
    </header>
  )
}
