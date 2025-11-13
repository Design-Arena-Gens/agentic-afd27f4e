'use client'

import { useState } from 'react'
import { StudyDocument, DailyGoal } from '../types'
import { CheckCircle2, Circle, Calendar, Clock, RotateCcw } from 'lucide-react'
import { format, parseISO, isPast, isToday } from 'date-fns'
import { calculateProgress } from '../utils/aiAnalyzer'

interface StudyPlanViewProps {
  document: StudyDocument
  onUpdate: (documentId: string, updates: Partial<StudyDocument>) => void
  onRecreate: () => void
}

export default function StudyPlanView({ document, onUpdate, onRecreate }: StudyPlanViewProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null)
  const studyPlan = document.studyPlan!

  const handleToggleGoal = (goalId: string) => {
    const updatedGoals = studyPlan.dailyGoals.map((goal) =>
      goal.id === goalId
        ? {
            ...goal,
            completed: !goal.completed,
            completedAt: !goal.completed ? new Date().toISOString() : undefined,
          }
        : goal
    )

    const updatedPlan = {
      ...studyPlan,
      dailyGoals: updatedGoals,
      completionPercentage: calculateProgress({ ...studyPlan, dailyGoals: updatedGoals }),
    }

    onUpdate(document.id, { studyPlan: updatedPlan })
  }

  const getConceptById = (conceptId: string) => {
    return document.keyConcepts.find((c) => c.id === conceptId)
  }

  const completionPercentage = studyPlan.completionPercentage

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Your Study Plan
          </h3>
          <button
            onClick={onRecreate}
            className="flex items-center text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Recreate Plan
          </button>
        </div>

        <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Overall Progress
            </span>
            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
              {completionPercentage}%
            </span>
          </div>
          <div className="w-full bg-white dark:bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {format(parseISO(studyPlan.startDate), 'MMM d')} -{' '}
              {format(parseISO(studyPlan.endDate), 'MMM d, yyyy')}
            </span>
            <span>{studyPlan.totalDays} days total</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {studyPlan.dailyGoals.map((goal) => {
          const goalDate = parseISO(goal.date)
          const isExpanded = expandedDay === goal.id
          const isPastDate = isPast(goalDate) && !isToday(goalDate)
          const isTodayDate = isToday(goalDate)

          return (
            <div
              key={goal.id}
              className={`border rounded-lg overflow-hidden transition-all ${
                goal.completed
                  ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
                  : isTodayDate
                  ? 'border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedDay(isExpanded ? null : goal.id)}
                className="w-full p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleGoal(goal.id)
                      }}
                      className="flex-shrink-0"
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-400 hover:text-primary-500" />
                      )}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Day {goal.dayNumber}
                        </span>
                        {isTodayDate && (
                          <span className="px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                            Today
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 mt-1 text-sm text-slate-600 dark:text-slate-400">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(goalDate, 'MMM d, yyyy')}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {goal.estimatedTime} min
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {goal.concepts.length} concept{goal.concepts.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-2 border-t border-slate-200 dark:border-slate-700 pt-3">
                  {goal.concepts.map((conceptId) => {
                    const concept = getConceptById(conceptId)
                    if (!concept) return null

                    return (
                      <div
                        key={conceptId}
                        className="bg-white dark:bg-slate-800 rounded-lg p-3 shadow-sm"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-slate-900 dark:text-white text-sm">
                            {concept.title}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
                              concept.priority === 'high'
                                ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                                : concept.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                                : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            }`}
                          >
                            {concept.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {concept.description}
                        </p>
                        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {concept.estimatedTime} minutes
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
