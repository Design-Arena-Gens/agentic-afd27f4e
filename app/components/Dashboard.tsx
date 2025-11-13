'use client'

import { useState, useEffect } from 'react'
import { User, StudyDocument } from '../types'
import { storage } from '../utils/storage'
import Header from './Header'
import DocumentList from './DocumentList'
import DocumentDetail from './DocumentDetail'
import UploadModal from './UploadModal'
import ProgressDashboard from './ProgressDashboard'
import NotificationPanel from './NotificationPanel'

interface DashboardProps {
  user: User
  onLogout: () => void
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [documents, setDocuments] = useState<StudyDocument[]>([])
  const [selectedDocument, setSelectedDocument] = useState<StudyDocument | null>(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [activeView, setActiveView] = useState<'documents' | 'progress'>('documents')

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = () => {
    const docs = storage.getDocuments()
    setDocuments(docs)
  }

  const handleDocumentUploaded = (document: StudyDocument) => {
    setDocuments(prev => [...prev, document])
    setShowUploadModal(false)
  }

  const handleDocumentDeleted = (documentId: string) => {
    storage.deleteDocument(documentId)
    setDocuments(prev => prev.filter(d => d.id !== documentId))
    if (selectedDocument?.id === documentId) {
      setSelectedDocument(null)
    }
  }

  const handleDocumentUpdated = (documentId: string, updates: Partial<StudyDocument>) => {
    storage.updateDocument(documentId, updates)
    setDocuments(prev =>
      prev.map(d => (d.id === documentId ? { ...d, ...updates } : d))
    )
    if (selectedDocument?.id === documentId) {
      setSelectedDocument(prev => (prev ? { ...prev, ...updates } : null))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Header
        user={user}
        onLogout={onLogout}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {activeView === 'documents' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-6">
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  Upload PDF
                </button>
              </div>

              <DocumentList
                documents={documents}
                selectedDocument={selectedDocument}
                onSelectDocument={setSelectedDocument}
              />

              <NotificationPanel />
            </div>

            <div className="lg:col-span-2">
              {selectedDocument ? (
                <DocumentDetail
                  document={selectedDocument}
                  onDelete={handleDocumentDeleted}
                  onUpdate={handleDocumentUpdated}
                />
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-12 flex flex-col items-center justify-center min-h-[500px]">
                  <div className="text-slate-400 dark:text-slate-500 text-center">
                    <svg
                      className="w-24 h-24 mx-auto mb-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="text-xl font-semibold mb-2">No document selected</h3>
                    <p className="text-sm">
                      Select a document from the list or upload a new PDF to get started
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <ProgressDashboard documents={documents} />
        )}
      </main>

      {showUploadModal && (
        <UploadModal
          userId={user.id}
          onClose={() => setShowUploadModal(false)}
          onUploadComplete={handleDocumentUploaded}
        />
      )}
    </div>
  )
}
