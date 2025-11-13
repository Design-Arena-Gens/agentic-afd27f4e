import { KeyConcept, StudyPlan, DailyGoal } from '../types'
import { nanoid } from 'nanoid'
import { addDays, format } from 'date-fns'

export function extractKeyConcepts(text: string): KeyConcept[] {
  // Simulate AI analysis by extracting key information
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20)

  // Extract potential concepts (words that appear frequently and are capitalized or important)
  const words = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || []
  const wordFrequency = new Map<string, number>()

  words.forEach(word => {
    if (word.length > 3 && !isCommonWord(word)) {
      wordFrequency.set(word, (wordFrequency.get(word) || 0) + 1)
    }
  })

  // Sort by frequency and take top concepts
  const topConcepts = Array.from(wordFrequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.min(15, wordFrequency.size))

  // Create key concepts with descriptions
  const concepts: KeyConcept[] = topConcepts.map(([title, frequency], index) => {
    // Find a sentence containing this concept for description
    const relevantSentence = sentences.find(s =>
      s.toLowerCase().includes(title.toLowerCase())
    )

    const description = relevantSentence
      ? relevantSentence.trim().substring(0, 200) + (relevantSentence.length > 200 ? '...' : '')
      : `Key concept related to ${title} that appears throughout the material.`

    // Prioritize based on frequency
    let priority: 'high' | 'medium' | 'low'
    if (index < 5) priority = 'high'
    else if (index < 10) priority = 'medium'
    else priority = 'low'

    // Estimate time based on priority
    const estimatedTime = priority === 'high' ? 45 : priority === 'medium' ? 30 : 20

    return {
      id: nanoid(),
      title,
      description,
      priority,
      estimatedTime,
    }
  })

  // Add some general study concepts if we have content
  if (text.length > 500 && concepts.length < 10) {
    concepts.push({
      id: nanoid(),
      title: 'Introduction and Overview',
      description: 'Understanding the fundamental concepts and structure of the material.',
      priority: 'high',
      estimatedTime: 45,
    })
  }

  if (text.length > 1000 && concepts.length < 12) {
    concepts.push({
      id: nanoid(),
      title: 'Core Principles',
      description: 'Mastering the essential principles and methodologies discussed in the text.',
      priority: 'high',
      estimatedTime: 40,
    })
  }

  return concepts
}

export function generateStudyPlan(
  documentId: string,
  concepts: KeyConcept[],
  daysToComplete: number,
  startDate: Date = new Date()
): StudyPlan {
  const totalEstimatedTime = concepts.reduce((sum, c) => sum + c.estimatedTime, 0)
  const averageTimePerDay = totalEstimatedTime / daysToComplete

  // Distribute concepts across days
  const dailyGoals: DailyGoal[] = []
  let currentDayConcepts: string[] = []
  let currentDayTime = 0
  let dayNumber = 1

  // Sort concepts by priority
  const sortedConcepts = [...concepts].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  sortedConcepts.forEach((concept, index) => {
    currentDayConcepts.push(concept.id)
    currentDayTime += concept.estimatedTime

    // Create a new day if we've reached the average time or it's the last concept
    const isLastConcept = index === sortedConcepts.length - 1
    const shouldCreateNewDay = currentDayTime >= averageTimePerDay || isLastConcept

    if (shouldCreateNewDay && dayNumber <= daysToComplete) {
      dailyGoals.push({
        id: nanoid(),
        date: format(addDays(startDate, dayNumber - 1), 'yyyy-MM-dd'),
        dayNumber,
        concepts: [...currentDayConcepts],
        estimatedTime: currentDayTime,
        completed: false,
      })

      currentDayConcepts = []
      currentDayTime = 0
      dayNumber++
    }
  })

  // If there are remaining concepts, add them to the last day
  if (currentDayConcepts.length > 0 && dailyGoals.length > 0) {
    const lastDay = dailyGoals[dailyGoals.length - 1]
    lastDay.concepts.push(...currentDayConcepts)
    lastDay.estimatedTime += currentDayTime
  }

  const endDate = addDays(startDate, daysToComplete - 1)

  return {
    id: nanoid(),
    documentId,
    startDate: format(startDate, 'yyyy-MM-dd'),
    endDate: format(endDate, 'yyyy-MM-dd'),
    totalDays: daysToComplete,
    dailyGoals,
    completionPercentage: 0,
  }
}

function isCommonWord(word: string): boolean {
  const commonWords = [
    'The', 'This', 'That', 'These', 'Those', 'What', 'When', 'Where',
    'Which', 'Who', 'Why', 'How', 'Are', 'Was', 'Were', 'Been', 'Being',
    'Have', 'Has', 'Had', 'Does', 'Did', 'Will', 'Would', 'Should', 'Could',
    'May', 'Might', 'Must', 'Can', 'Such', 'Some', 'Many', 'Much', 'More',
    'Most', 'Other', 'Another', 'Same', 'Different', 'Each', 'Every', 'All',
    'Both', 'Few', 'Several', 'Any', 'None', 'One', 'Two', 'Three', 'First',
    'Second', 'Third', 'Last', 'Next', 'Previous', 'New', 'Old', 'Good', 'Bad',
    'Great', 'Small', 'Large', 'Big', 'Little', 'Long', 'Short', 'High', 'Low'
  ]
  return commonWords.includes(word)
}

export function calculateProgress(studyPlan: StudyPlan): number {
  const completedDays = studyPlan.dailyGoals.filter(g => g.completed).length
  return Math.round((completedDays / studyPlan.totalDays) * 100)
}
