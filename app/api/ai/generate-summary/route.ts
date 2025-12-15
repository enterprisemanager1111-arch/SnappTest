import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { generateAISummary } from '@/lib/ai/summarizer'

export async function POST(request: NextRequest) {
  try {
    const { testId } = await request.json()

    if (!testId) {
      return NextResponse.json({ error: 'Test ID required' }, { status: 400 })
    }

    // Get authenticated user
    const supabase = await createServerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get test with responses
    const { data: test, error: testError } = await supabase
      .from('tests')
      .select(`
        *,
        test_questions(*),
        test_responses(
          *,
          response_answers(*)
        )
      `)
      .eq('id', testId)
      .single()

    if (testError || !test) {
      return NextResponse.json({ error: 'Test not found' }, { status: 404 })
    }

    // Verify user owns this test
    if (test.founder_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if test has responses
    if (!test.test_responses || test.test_responses.length === 0) {
      return NextResponse.json(
        { error: 'No responses to analyze yet' },
        { status: 400 }
      )
    }

    // Prepare data for AI
    const summaryData = {
      testTitle: test.title,
      testType: test.test_type,
      responses: test.test_responses.map((response: any) => ({
        answers: response.response_answers || [],
        questions: test.test_questions || [],
        deviceType: response.device_type,
        completionTime: response.completion_time_seconds
      }))
    }

    // Generate AI summary
    const summary = await generateAISummary(summaryData)

    // Save summary to database
    const { data: savedSummary, error: saveError } = await supabase
      .from('ai_summaries')
      .insert({
        test_id: testId,
        key_findings: summary.key_findings,
        friction_points: summary.friction_points,
        suggestions: summary.suggestions,
        sentiment_score: summary.sentiment_score,
        priority_actions: summary.priority_actions,
        summary_text: summary.summary_text,
        ai_model: 'gpt-4', // or 'gemini-pro'
        generated_at: new Date().toISOString(),
        tokens_used: 0 // Update with actual token count if available
      })
      .select()
      .single()

    if (saveError) {
      console.error('Error saving summary:', saveError)
      // Still return the summary even if save fails
      return NextResponse.json({ summary })
    }

    return NextResponse.json({ summary: savedSummary })
  } catch (error: any) {
    console.error('Error generating AI summary:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate summary' },
      { status: 500 }
    )
  }
}
