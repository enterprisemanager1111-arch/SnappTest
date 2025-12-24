'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Star, X, Loader2, Send } from 'lucide-react'

interface FounderRatingFormProps {
  testId: string
  responseId: string
  testerId: string
  founderId: string
  onClose: () => void
  onSuccess?: () => void
}

interface RatingCriteria {
  label: string
  description: string
  key: 'rating_clarity' | 'rating_communication' | 'rating_fairness' | 'overall_rating'
}

const RATING_CRITERIA: RatingCriteria[] = [
  {
    label: 'Clarity of Instructions',
    description: 'How clear were the test requirements and expectations?',
    key: 'rating_clarity'
  },
  {
    label: 'Communication',
    description: 'How responsive and helpful was the founder?',
    key: 'rating_communication'
  },
  {
    label: 'Fairness',
    description: 'How fair was the review process and payout?',
    key: 'rating_fairness'
  },
  {
    label: 'Overall Experience',
    description: 'Your overall experience working with this founder',
    key: 'overall_rating'
  }
]

export function FounderRatingForm({
  testId,
  responseId,
  testerId,
  founderId,
  onClose,
  onSuccess
}: FounderRatingFormProps) {
  const [ratings, setRatings] = useState<Record<string, number>>({
    rating_clarity: 0,
    rating_communication: 0,
    rating_fairness: 0,
    overall_rating: 0
  })
  const [reviewText, setReviewText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [hoveredRatings, setHoveredRatings] = useState<Record<string, number>>({})

  const handleSubmit = async () => {
    // Validate all ratings are provided
    const allRated = Object.values(ratings).every(r => r > 0)
    if (!allRated) {
      toast.error('Please provide all ratings')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase
        .from('founder_reviews')
        .insert({
          test_id: testId,
          response_id: responseId,
          tester_id: testerId,
          founder_id: founderId,
          rating_clarity: ratings.rating_clarity,
          rating_communication: ratings.rating_communication,
          rating_fairness: ratings.rating_fairness,
          overall_rating: ratings.overall_rating,
          review_text: reviewText.trim() || null
        })

      if (error) throw error

      toast.success('Thank you for your feedback!')
      onSuccess?.()
      onClose()
    } catch (error: any) {
      console.error('Error submitting review:', error)
      if (error.code === '23505') {
        toast.error('You have already rated this experience')
      } else {
        toast.error(error.message || 'Failed to submit review')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const setRating = (key: string, value: number) => {
    setRatings(prev => ({ ...prev, [key]: value }))
  }

  const getDisplayRating = (key: string) => {
    return hoveredRatings[key] || ratings[key] || 0
  }

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 1: return 'Poor'
      case 2: return 'Fair'
      case 3: return 'Good'
      case 4: return 'Very Good'
      case 5: return 'Excellent'
      default: return ''
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Rate Your Experience
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Help other testers by sharing your feedback
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-6">
          {RATING_CRITERIA.map((criteria) => (
            <div key={criteria.key}>
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-900 dark:text-white">
                  {criteria.label}
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {criteria.description}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(criteria.key, star)}
                      onMouseEnter={() => setHoveredRatings(prev => ({ ...prev, [criteria.key]: star }))}
                      onMouseLeave={() => setHoveredRatings(prev => ({ ...prev, [criteria.key]: 0 }))}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          star <= getDisplayRating(criteria.key)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300 dark:text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {getDisplayRating(criteria.key) > 0 && (
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {getRatingLabel(getDisplayRating(criteria.key))}
                  </span>
                )}
              </div>
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
              Written Review (Optional)
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share more details about your experience..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || !Object.values(ratings).every(r => r > 0)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            Submit Review
          </button>
        </div>
      </div>
    </div>
  )
}

