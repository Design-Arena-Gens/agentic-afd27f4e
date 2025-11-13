'use client'

import { StudyDocument } from '../types'
import { FileText, Calendar, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'

interface DocumentListProps {
  documents: StudyDocument[]
  selectedDocument: StudyDocument | null
  onSelectDocument: (document: StudyDocument) => void
}

export default function DocumentList({
  documents,
  selectedDocument,
  onSelectDocument,
}: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <div className="text-center text-slate-500 dark:text-slate-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No documents yet</p>
          <p className="text-xs mt-1">Upload your first PDF to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          My Documents ({documents.length})
        </h2>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-700 max-h-[600px] overflow-y-auto">
        {documents.map((doc) => (
          <button
            key={doc.id}
            onClick={() => onSelectDocument(doc)}
            className={`w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${
              selectedDocument?.id === doc.id
                ? 'bg-primary-50 dark:bg-primary-900/20 border-l-4 border-primary-500'
                : ''
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-1">
                <FileText className="w-5 h-5 text-primary-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-slate-900 dark:text-white truncate">
                  {doc.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {format(new Date(doc.uploadDate), 'MMM d, yyyy')}
                  </span>
                  <span>•</span>
                  <span>{doc.totalPages} pages</span>
                  {doc.studyPlan && (
                    <>
                      <span>•</span>
                      <span className="flex items-center text-green-600 dark:text-green-400">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {doc.studyPlan.completionPercentage}%
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
