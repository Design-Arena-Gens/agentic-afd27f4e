'use client'

import { useState } from 'react'
import { StudyDocument } from '../types'
import { Trash2, Calendar, FileText, Brain, Clock } from 'lucide-react'
import { format } from 'date-fns'
import StudyPlanCreator from './StudyPlanCreator'
import StudyPlanView from './StudyPlanView'

interface DocumentDetailProps {
  document: StudyDocument
  onDelete: (documentId: string) => void
  onUpdate: (documentId: string, updates: Partial<StudyDocument>) => void
}

export default function DocumentDetail({
  document,
  onDelete,
  onUpdate,
}: DocumentDetailProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showCreatePlan, setShowCreatePlan] = useState(false)

  const handleDelete = () => {
    onDelete(document.id)
    setShowDeleteConfirm(false)
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6 text-white">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">{document.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-primary-100">
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                Uploaded {format(new Date(document.uploadDate), 'MMM d, yyyy')}
              </span>
              <span className="flex items-center">
                <FileText className="w-4 h-4 mr-2" />
                {document.totalPages} pages
              </span>
              <span className="flex items-center">
                <Brain className="w-4 h-4 mr-2" />
                {document.keyConcepts.length} concepts
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-primary-600 rounded-lg transition-colors"
            aria-label="Delete document"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {document.studyPlan ? (
          <StudyPlanView
            document={document}
            onUpdate={onUpdate}
            onRecreate={() => setShowCreatePlan(true)}
          />
        ) : (
          <>
            {showCreatePlan ? (
              <StudyPlanCreator
                document={document}
                onPlanCreated={(plan) => {
                  onUpdate(document.id, { studyPlan: plan })
                  setShowCreatePlan(false)
                }}
                onCancel={() => setShowCreatePlan(false)}
              />
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                    Key Concepts Identified
                  </h3>
                  <div className="space-y-3">
                    {document.keyConcepts.map((concept) => (
                      <div
                        key={concept.id}
                        className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-slate-900 dark:text-white">
                            {concept.title}
                          </h4>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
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
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
                          {concept.description}
                        </p>
                        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                          <Clock className="w-3 h-3 mr-1" />
                          {concept.estimatedTime} minutes
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowCreatePlan(true)}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  Create Study Plan
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Delete Document?
            </h3>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Are you sure you want to delete "{document.title}"? This action cannot be
              undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
