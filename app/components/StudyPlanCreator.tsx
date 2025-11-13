'use client'

import { useState } from 'react'
import { StudyDocument, StudyPlan } from '../types'
import { generateStudyPlan } from '../utils/aiAnalyzer'
import { Calendar, Clock } from 'lucide-react'

interface StudyPlanCreatorProps {
  document: StudyDocument
  onPlanCreated: (plan: StudyPlan) => void
  onCancel: () => void
}

export default function StudyPlanCreator({
  document,
  onPlanCreated,
  onCancel,
}: StudyPlanCreatorProps) {
  const [days, setDays] = useState(14)
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [isGenerating, setIsGenerating] = useState(false)

  const totalEstimatedTime = document.keyConcepts.reduce(
    (sum, c) => sum + c.estimatedTime,
    0
  )

  const handleGenerate = () => {
    setIsGenerating(true)

    // Simulate AI processing time
    setTimeout(() => {
      const plan = generateStudyPlan(
        document.id,
        document.keyConcepts,
        days,
        new Date(startDate)
      )
      onPlanCreated(plan)
      setIsGenerating(false)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Create Your Study Plan
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          We've identified {document.keyConcepts.length} key concepts in your document.
          Set your study timeline and we'll create a personalized daily plan.
        </p>
      </div>

      <div className="bg-primary-50 dark:bg-primary-900/20 rounded-lg p-4">
        <div className="flex items-center text-sm">
          <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400 mr-2" />
          <span className="text-slate-700 dark:text-slate-300">
            Total estimated study time:{' '}
            <strong className="text-slate-900 dark:text-white">
              {Math.round(totalEstimatedTime / 60)} hours {totalEstimatedTime % 60} minutes
            </strong>
          </span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Start Date
        </label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Study Period: {days} days
        </label>
        <input
          type="range"
          min="3"
          max="90"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
        />
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
          <span>3 days</span>
          <span>90 days</span>
        </div>
        <div className="mt-3 text-sm text-slate-600 dark:text-slate-300 text-center">
          Average: <strong>{Math.round(totalEstimatedTime / days)} minutes per day</strong>
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          onClick={onCancel}
          className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium"
          disabled={isGenerating}
        >
          Cancel
        </button>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex-1 px-4 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white rounded-lg transition-colors font-semibold shadow-md hover:shadow-lg"
        >
          {isGenerating ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </span>
          ) : (
            'Generate Study Plan'
          )}
        </button>
      </div>
    </div>
  )
}
