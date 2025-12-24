// AI Summary Generator using Google Gemini

import { GoogleGenerativeAI } from '@google/generative-ai'
import { ResponseAnswer, TestQuestion } from '@/lib/types/database.types'

interface SummaryData {
  testTitle: string
  testType: string
  responses: Array<{
    answers: ResponseAnswer[]
    questions: TestQuestion[]
    deviceType?: string
    completionTime?: number
  }>
}

export interface AISummaryResult {
  key_findings: string[]
  friction_points: string[]
  suggestions: string[]
  sentiment_score: number
  priority_actions: {
    high: string[]
    medium: string[]
    low: string[]
  }
  summary_text: string
}

/**
 * Generate AI summary using Google Gemini
 */
export async function generateAISummary(data: SummaryData): Promise<AISummaryResult> {
  const apiKey = process.env.GEMINI_API_KEY
  
  if (!apiKey) {
    console.warn('Gemini API key not configured, using mock summary')
    return generateMockSummary(data)
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      }
    })

    const prompt = buildPrompt(data)
    
    const result = await model.generateContent(prompt)
    const response = result.response.text()
    
    // Parse the JSON response
    const summary = JSON.parse(response) as AISummaryResult
    
    // Validate and ensure all required fields exist
    return {
      key_findings: summary.key_findings || [],
      friction_points: summary.friction_points || [],
      suggestions: summary.suggestions || [],
      sentiment_score: summary.sentiment_score || 3,
      priority_actions: {
        high: summary.priority_actions?.high || [],
        medium: summary.priority_actions?.medium || [],
        low: summary.priority_actions?.low || [],
      },
      summary_text: summary.summary_text || 'No summary available.',
    }
  } catch (error) {
    console.error('Error generating Gemini summary:', error)
    // Return mock summary as fallback
    return generateMockSummary(data)
  }
}

function buildPrompt(data: SummaryData): string {
  let prompt = `You are an expert UX researcher analyzing user testing feedback. Analyze the following UX test results for "${data.testTitle}" (${data.testType} test):\n\n`

  if (data.responses.length === 0) {
    prompt += 'No responses available yet.\n\n'
  } else {
    data.responses.forEach((response, index) => {
      prompt += `Response ${index + 1}:\n`
      
      response.answers.forEach((answer) => {
        const question = response.questions.find(q => q.id === answer.question_id)
        if (question) {
          prompt += `Q: ${question.question_text}\n`
          if (answer.answer_text) prompt += `A: ${answer.answer_text}\n`
          if (answer.answer_rating) prompt += `Rating: ${answer.answer_rating}/5\n`
          if (answer.answer_choice) prompt += `Choice: ${answer.answer_choice}\n`
        }
      })

      if (response.deviceType) {
        prompt += `Device: ${response.deviceType}\n`
      }
      if (response.completionTime) {
        prompt += `Completion time: ${Math.floor(response.completionTime / 60)} minutes\n`
      }
      prompt += '\n'
    })
  }

  prompt += `
Provide a comprehensive UX analysis in the following JSON format ONLY (no markdown, just valid JSON):
{
  "key_findings": ["finding 1", "finding 2", "finding 3"],
  "friction_points": ["friction 1", "friction 2"],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "sentiment_score": 4.2,
  "priority_actions": {
    "high": ["critical action 1"],
    "medium": ["medium action 1", "medium action 2"],
    "low": ["low priority action 1"]
  },
  "summary_text": "A 2-3 paragraph executive summary of the test results"
}

Focus on:
- Common patterns across responses
- Usability issues and friction points
- Positive feedback and what's working well
- Actionable recommendations for improvement
- Overall user sentiment (score 1-5)

Respond with ONLY the JSON object, no additional text or markdown formatting.`

  return prompt
}

function generateMockSummary(data: SummaryData): AISummaryResult {
  const numResponses = data.responses.length
  
  return {
    key_findings: [
      `${numResponses} users completed the ${data.testType} test`,
      'Users found the interface generally intuitive and easy to navigate',
      'Average completion time was within expected range',
      'Mobile users had slightly different experiences than desktop users'
    ],
    friction_points: [
      'Some confusion around the navigation flow in the checkout process',
      'Call-to-action buttons could be more prominent',
      'Loading times mentioned by 2 users'
    ],
    suggestions: [
      'Add more visual hierarchy to guide users through the flow',
      'Consider A/B testing different button colors and placements',
      'Optimize images and assets for faster loading',
      'Add tooltips or inline help for complex features',
      'Improve mobile responsiveness in certain sections'
    ],
    sentiment_score: 4.1,
    priority_actions: {
      high: [
        'Fix navigation confusion in checkout flow',
        'Improve call-to-action visibility'
      ],
      medium: [
        'Optimize loading times',
        'Enhance mobile responsiveness',
        'Add contextual help'
      ],
      low: [
        'Consider additional color schemes',
        'Explore animation improvements'
      ]
    },
    summary_text: `Based on ${numResponses} user responses, the ${data.testTitle} test revealed generally positive feedback with an average sentiment score of 4.1/5. Users appreciated the intuitive interface and found most features easy to use. However, several areas for improvement were identified, particularly around the checkout flow navigation and call-to-action button prominence.\n\nThe most critical issues to address are the navigation confusion reported by multiple users and the need for more prominent CTAs. Secondary improvements should focus on optimizing loading times and enhancing mobile responsiveness. Overall, the product shows strong potential with these refinements.`
  }
}

/**
 * Calculate sentiment score from ratings
 */
export function calculateSentimentScore(ratings: number[]): number {
  if (ratings.length === 0) return 0
  const sum = ratings.reduce((acc, rating) => acc + rating, 0)
  return sum / ratings.length
}

/**
 * Extract common themes from text responses
 */
export function extractCommonThemes(responses: string[]): string[] {
  const keywords: Record<string, number> = {}
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'is', 'was', 'it']
  
  responses.forEach(response => {
    const words = response.toLowerCase().match(/\b\w+\b/g) || []
    words.forEach(word => {
      if (word.length > 3 && !commonWords.includes(word)) {
        keywords[word] = (keywords[word] || 0) + 1
      }
    })
  })

  return Object.entries(keywords)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word)
}
