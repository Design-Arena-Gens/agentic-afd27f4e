'use client'

import { StudyDocument, ProgressStats } from '../types'
import { TrendingUp, Clock, Target, Flame, Calendar, CheckCircle } from 'lucide-react'
import { format, parseISO, differenceInDays, isToday } from 'date-fns'

interface ProgressDashboardProps {
  documents: StudyDocument[]
}

export default function ProgressDashboard({ documents }: ProgressDashboardProps) {
  const calculateStats = (): ProgressStats => {
    let totalConcepts = 0
    let completedConcepts = 0
    let totalStudyTime = 0
    let currentStreak = 0

    const docsWithPlans = documents.filter(d => d.studyPlan)

    docsWithPlans.forEach(doc => {
      if (doc.studyPlan) {
        totalConcepts += doc.keyConcepts.length

        const completedGoals = doc.studyPlan.dailyGoals.filter(g => g.completed)
        completedGoals.forEach(goal => {
          completedConcepts += goal.concepts.length
          totalStudyTime += goal.estimatedTime
        })
      }
    })

    // Calculate streak (simplified - checks consecutive completed days)
    const allGoals = docsWithPlans
      .flatMap(d => d.studyPlan?.dailyGoals || [])
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    let streak = 0
    const today = new Date()
    for (const goal of allGoals) {
      const goalDate = parseISO(goal.date)
      const daysDiff = differenceInDays(today, goalDate)

      if (daysDiff === streak && goal.completed) {
        streak++
      } else if (daysDiff > streak) {
        break
      }
    }
    currentStreak = streak

    const completionRate = totalConcepts > 0 ? (completedConcepts / totalConcepts) * 100 : 0

    return {
      totalConcepts,
      completedConcepts,
      totalStudyTime,
      currentStreak,
      completionRate,
    }
  }

  const stats = calculateStats()

  const upcomingGoals = documents
    .filter(d => d.studyPlan)
    .flatMap(doc =>
      doc.studyPlan!.dailyGoals
        .filter(g => !g.completed)
        .map(g => ({ ...g, documentTitle: doc.title, documentId: doc.id }))
    )
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5)

  const recentCompletions = documents
    .filter(d => d.studyPlan)
    .flatMap(doc =>
      doc.studyPlan!.dailyGoals
        .filter(g => g.completed)
        .map(g => ({ ...g, documentTitle: doc.title }))
    )
    .sort((a, b) => {
      const aDate = a.completedAt || a.date
      const bDate = b.completedAt || b.date
      return new Date(bDate).getTime() - new Date(aDate).getTime()
    })
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Target className="w-8 h-8 opacity-80" />
            <span className="text-3xl font-bold">{Math.round(stats.completionRate)}%</span>
          </div>
          <h3 className="text-sm font-medium opacity-90">Overall Completion</h3>
          <p className="text-xs opacity-75 mt-1">
            {stats.completedConcepts} of {stats.totalConcepts} concepts
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Flame className="w-8 h-8 opacity-80" />
            <span className="text-3xl font-bold">{stats.currentStreak}</span>
          </div>
          <h3 className="text-sm font-medium opacity-90">Day Streak</h3>
          <p className="text-xs opacity-75 mt-1">Keep up the momentum!</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 opacity-80" />
            <span className="text-3xl font-bold">{Math.round(stats.totalStudyTime / 60)}</span>
          </div>
          <h3 className="text-sm font-medium opacity-90">Hours Studied</h3>
          <p className="text-xs opacity-75 mt-1">{stats.totalStudyTime % 60} minutes</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 opacity-80" />
            <span className="text-3xl font-bold">{documents.length}</span>
          </div>
          <h3 className="text-sm font-medium opacity-90">Active Documents</h3>
          <p className="text-xs opacity-75 mt-1">Study materials</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-4 text-white">
            <h3 className="text-lg font-semibold flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Upcoming Goals
            </h3>
          </div>
          <div className="p-4">
            {upcomingGoals.length > 0 ? (
              <div className="space-y-3">
                {upcomingGoals.map((goal) => {
                  const goalDate = parseISO(goal.date)
                  const isTodayGoal = isToday(goalDate)

                  return (
                    <div
                      key={goal.id}
                      className={`p-3 rounded-lg border ${
                        isTodayGoal
                          ? 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-slate-900 dark:text-white text-sm">
                              {goal.documentTitle}
                            </h4>
                            {isTodayGoal && (
                              <span className="px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                                Today
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            Day {goal.dayNumber} • {goal.concepts.length} concepts • {goal.estimatedTime} min
                          </p>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap ml-2">
                          {format(goalDate, 'MMM d')}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No upcoming goals</p>
                <p className="text-xs mt-1">Create a study plan to get started</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 text-white">
            <h3 className="text-lg font-semibold flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              Recent Completions
            </h3>
          </div>
          <div className="p-4">
            {recentCompletions.length > 0 ? (
              <div className="space-y-3">
                {recentCompletions.map((goal) => (
                  <div
                    key={goal.id}
                    className="p-3 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">
                          {goal.documentTitle}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          Day {goal.dayNumber} • {goal.concepts.length} concepts • {goal.estimatedTime} min
                        </p>
                      </div>
                      <div className="text-right ml-2">
                        <CheckCircle className="w-5 h-5 text-green-500 mb-1" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {format(parseISO(goal.completedAt || goal.date), 'MMM d')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No completions yet</p>
                <p className="text-xs mt-1">Start studying to see your progress</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {documents.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Document Progress
          </h3>
          <div className="space-y-4">
            {documents.map((doc) => {
              const completion = doc.studyPlan?.completionPercentage || 0
              return (
                <div key={doc.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                      {doc.title}
                    </span>
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400 ml-2">
                      {completion}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
