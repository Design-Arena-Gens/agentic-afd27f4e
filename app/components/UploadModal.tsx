'use client'

import { useState, useRef } from 'react'
import { StudyDocument } from '../types'
import { Upload, X, FileText, Loader2 } from 'lucide-react'
import { parsePDF, getPDFPageCount } from '../utils/pdfParser'
import { extractKeyConcepts } from '../utils/aiAnalyzer'
import { nanoid } from 'nanoid'

interface UploadModalProps {
  userId: string
  onClose: () => void
  onUploadComplete: (document: StudyDocument) => void
}

export default function UploadModal({
  userId,
  onClose,
  onUploadComplete,
}: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
    } else {
      alert('Please select a valid PDF file')
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile)
    } else {
      alert('Please drop a valid PDF file')
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setIsProcessing(true)
    setProgress(10)
    setStatusMessage('Reading PDF file...')

    try {
      // Get page count
      const pageCount = await getPDFPageCount(file)
      setProgress(30)

      // Parse PDF text
      setStatusMessage('Extracting text content...')
      const extractedText = await parsePDF(file)
      setProgress(50)

      // AI Analysis
      setStatusMessage('Analyzing content with AI...')
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate AI processing
      const keyConcepts = extractKeyConcepts(extractedText)
      setProgress(80)

      // Create document
      setStatusMessage('Creating study document...')
      const document: StudyDocument = {
        id: nanoid(),
        userId,
        title: file.name.replace('.pdf', ''),
        fileName: file.name,
        uploadDate: new Date().toISOString(),
        totalPages: pageCount,
        extractedText,
        keyConcepts,
      }

      setProgress(100)
      setStatusMessage('Complete!')

      // Small delay to show completion
      await new Promise((resolve) => setTimeout(resolve, 500))

      onUploadComplete(document)
    } catch (error) {
      console.error('Error processing PDF:', error)
      alert('Failed to process PDF. Please try again.')
      setIsProcessing(false)
      setProgress(0)
      setStatusMessage('')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Upload Study Material
          </h2>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {!file ? (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-12 text-center hover:border-primary-400 dark:hover:border-primary-500 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Drop your PDF here
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                or click to browse files
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4 flex items-center space-x-3">
                <FileText className="w-10 h-10 text-primary-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-slate-900 dark:text-white truncate">
                    {file.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                {!isProcessing && (
                  <button
                    onClick={() => setFile(null)}
                    className="p-2 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                )}
              </div>

              {isProcessing && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">
                      {statusMessage}
                    </span>
                    <span className="font-medium text-primary-600 dark:text-primary-400">
                      {progress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white rounded-lg transition-colors font-semibold shadow-md hover:shadow-lg flex items-center justify-center"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Upload & Analyze
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
