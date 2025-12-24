import { NextRequest, NextResponse } from 'next/server'
import { createAuthenticatedClient } from '@/lib/supabase/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

interface GenerateTestRequest {
  mode: 'full' | 'title' | 'description' | 'requirements' | 'questions'
  context: {
    productDescription?: string
    targetAudience?: string
    testType?: string
    existingTitle?: string
    existingDescription?: string
    existingRequirements?: string
    numQuestions?: number
  }
}

interface GeneratedQuestion {
  question_text: string
  question_type: 'text' | 'rating' | 'yes_no' | 'multiple_choice'
  is_required: boolean
  options?: { options: string[] }
}

interface GeneratedTest {
  title?: string
  description?: string
  requirements?: string
  questions?: GeneratedQuestion[]
}

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user from request headers
    const { user, error: authError } = await createAuthenticatedClient(request)

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: GenerateTestRequest = await request.json()
    const { mode, context } = body

    if (!mode || !context) {
      return NextResponse.json(
        { error: 'Mode and context are required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    
    if (!apiKey) {
      // Return mock data if no API key
      return NextResponse.json({ 
        generated: generateMockContent(mode, context) 
      })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      }
    })

    const prompt = buildGenerationPrompt(mode, context)
    const result = await model.generateContent(prompt)
    const response = result.response.text()
    
    const generated = JSON.parse(response) as GeneratedTest

    return NextResponse.json({ generated })
  } catch (error: any) {
    console.error('Error generating test content:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    )
  }
}

function buildGenerationPrompt(mode: string, context: GenerateTestRequest['context']): string {
  const testTypeDescriptions: Record<string, string> = {
    'basic_survey': 'a quick survey-based test with text responses',
    'video_insights': 'a comprehensive test with video/screen recordings and detailed feedback',
    'deep_dive': 'an in-depth premium testing session with expert testers'
  }

  const testTypeDesc = context.testType 
    ? testTypeDescriptions[context.testType] || context.testType 
    : 'a user experience test'

  let baseContext = `You are an expert UX researcher helping create ${testTypeDesc}.`
  
  if (context.productDescription) {
    baseContext += `\n\nProduct/App Description: ${context.productDescription}`
  }
  if (context.targetAudience) {
    baseContext += `\nTarget Audience: ${context.targetAudience}`
  }

  let prompt = baseContext + '\n\n'

  switch (mode) {
    case 'full':
      prompt += `Generate a complete UX test configuration in the following JSON format ONLY:
{
  "title": "A compelling, specific test title (max 60 chars)",
  "description": "A clear 2-3 sentence description of what this test is about and what feedback you're seeking",
  "requirements": "Specific instructions for testers including what to focus on, any prerequisites, and expected time",
  "questions": [
    {
      "question_text": "The question to ask testers",
      "question_type": "text|rating|yes_no|multiple_choice",
      "is_required": true,
      "options": { "options": ["Option 1", "Option 2"] }  // Only for multiple_choice
    }
  ]
}

Generate 4-6 diverse questions covering:
- First impressions and visual appeal
- Ease of use and navigation
- Specific feature feedback
- Pain points and friction
- Suggestions for improvement
- Overall satisfaction (rating)

Respond with ONLY the JSON object, no markdown.`
      break

    case 'title':
      prompt += `Generate a compelling, specific test title for this UX test.
${context.existingDescription ? `\nCurrent description: ${context.existingDescription}` : ''}

Return JSON format: { "title": "Your generated title here" }

The title should be:
- Specific and descriptive
- Max 60 characters
- Action-oriented
- Clear about what's being tested

Respond with ONLY the JSON object, no markdown.`
      break

    case 'description':
      prompt += `Generate a clear, engaging description for this UX test.
${context.existingTitle ? `\nTest title: ${context.existingTitle}` : ''}

Return JSON format: { "description": "Your generated description here" }

The description should be:
- 2-3 sentences
- Clearly explain what feedback is needed
- Motivate testers to participate
- Be specific about the testing focus

Respond with ONLY the JSON object, no markdown.`
      break

    case 'requirements':
      prompt += `Generate clear testing requirements and instructions.
${context.existingTitle ? `\nTest title: ${context.existingTitle}` : ''}
${context.existingDescription ? `\nDescription: ${context.existingDescription}` : ''}

Return JSON format: { "requirements": "Your generated requirements here" }

The requirements should include:
- Time estimate
- Any prerequisites
- Specific areas to focus on
- What makes a good response

Respond with ONLY the JSON object, no markdown.`
      break

    case 'questions':
      const numQuestions = context.numQuestions || 5
      prompt += `Generate ${numQuestions} diverse, insightful questions for this UX test.
${context.existingTitle ? `\nTest title: ${context.existingTitle}` : ''}
${context.existingDescription ? `\nDescription: ${context.existingDescription}` : ''}
${context.existingRequirements ? `\nRequirements: ${context.existingRequirements}` : ''}

Return JSON format:
{
  "questions": [
    {
      "question_text": "The question",
      "question_type": "text|rating|yes_no|multiple_choice",
      "is_required": true,
      "options": { "options": ["Option 1", "Option 2"] }  // Only for multiple_choice
    }
  ]
}

Include a mix of:
- Open-ended text questions for detailed feedback
- Rating questions for quantitative data
- Yes/No for quick binary feedback
- Multiple choice for structured responses

Respond with ONLY the JSON object, no markdown.`
      break
  }

  return prompt
}

function generateMockContent(mode: string, context: GenerateTestRequest['context']): GeneratedTest {
  switch (mode) {
    case 'full':
      return {
        title: 'Test Your Product\'s User Experience',
        description: 'We want to understand how users interact with our product and identify areas for improvement. Your feedback will help us create a better experience for everyone.',
        requirements: 'Please spend 5-10 minutes exploring the product naturally. Focus on the main user flow and note any confusion or friction you encounter. Provide honest, detailed feedback.',
        questions: [
          {
            question_text: 'What was your first impression when you saw the interface?',
            question_type: 'text',
            is_required: true
          },
          {
            question_text: 'How easy was it to navigate through the product?',
            question_type: 'rating',
            is_required: true
          },
          {
            question_text: 'Did you encounter any confusion or difficulty?',
            question_type: 'yes_no',
            is_required: true
          },
          {
            question_text: 'What would you improve about this product?',
            question_type: 'text',
            is_required: true
          },
          {
            question_text: 'How likely are you to recommend this product?',
            question_type: 'rating',
            is_required: true
          }
        ]
      }

    case 'title':
      return {
        title: context.existingDescription 
          ? 'User Experience Evaluation Test'
          : 'Comprehensive Product Usability Test'
      }

    case 'description':
      return {
        description: 'Help us improve our product by sharing your honest feedback. We\'re looking for insights on usability, visual design, and overall user experience. Your input is valuable and will directly influence our product development.'
      }

    case 'requirements':
      return {
        requirements: 'Please spend 10-15 minutes exploring the product. Test all major features and document your experience. We value detailed, constructive feedback that can help us improve.'
      }

    case 'questions':
      return {
        questions: [
          {
            question_text: 'Describe your overall experience using the product.',
            question_type: 'text',
            is_required: true
          },
          {
            question_text: 'Rate the visual design and aesthetics.',
            question_type: 'rating',
            is_required: true
          },
          {
            question_text: 'Was the navigation intuitive?',
            question_type: 'yes_no',
            is_required: true
          },
          {
            question_text: 'What features would you like to see added?',
            question_type: 'text',
            is_required: false
          },
          {
            question_text: 'Overall, how satisfied are you with the product?',
            question_type: 'rating',
            is_required: true
          }
        ]
      }

    default:
      return {}
  }
}

