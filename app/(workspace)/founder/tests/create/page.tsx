'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { TestType, QuestionType } from '@/lib/types/database.types'
import toast from 'react-hot-toast'
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Upload, 
  Link as LinkIcon, 
  FileImage, 
  Figma, 
  Save,
  DollarSign,
  Users,
  Clock,
  Zap
} from 'lucide-react'
import Link from 'next/link'

interface Question {
  question_text: string
  question_type: QuestionType
  question_order: number
  options?: { options?: string[] }
  is_required: boolean
}

interface TestAsset {
  asset_type: 'url' | 'screenshot' | 'figma' | 'video' | 'document'
  asset_url: string
  asset_name: string
  display_order: number
}

export default function CreateTestPage() {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)

  // Test configuration
  const [testType, setTestType] = useState<TestType>('basic_survey')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [requirements, setRequirements] = useState('')
  const [numTesters, setNumTesters] = useState(10)
  
  // Assets
  const [assets, setAssets] = useState<TestAsset[]>([])
  const [assetType, setAssetType] = useState<'url' | 'screenshot' | 'figma'>('url')
  const [assetInput, setAssetInput] = useState('')
  
  // Questions
  const [questions, setQuestions] = useState<Question[]>([
    {
      question_text: '',
      question_type: 'text',
      question_order: 0,
      is_required: true
    }
  ])

  // Pricing based on test type (simplified pricing)
  const getPricing = () => {
    switch (testType) {
      case 'basic_survey':
        return {
          pricePerTester: 1.5,
          founderPrice: 49,
          defaultTesters: 10,
          margin: 49 - (1.5 * numTesters)
        }
      case 'video_insights':
        return {
          pricePerTester: 4,
          founderPrice: 149,
          defaultTesters: 10,
          margin: 149 - (4 * numTesters)
        }
      case 'deep_dive':
        return {
          pricePerTester: 6,
          founderPrice: 299,
          defaultTesters: 20,
          margin: 299 - (6 * numTesters)
        }
      default:
        return { pricePerTester: 1.5, founderPrice: 49, defaultTesters: 10, margin: 30 }
    }
  }

  const pricing = getPricing()

  // Add asset
  const addAsset = async () => {
    if (!assetInput.trim()) return

    const newAsset: TestAsset = {
      asset_type: assetType,
      asset_url: assetInput,
      asset_name: assetInput.split('/').pop() || 'Asset',
      display_order: assets.length
    }

    setAssets([...assets, newAsset])
    setAssetInput('')
  }

  // Upload file to Supabase Storage
  const uploadFile = async (file: File) => {
    if (!user) return null

    try {
      setUploadingFile(true)
      
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `${fileName}`

      const { error: uploadError, data } = await supabase.storage
        .from('test-assets')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('test-assets')
        .getPublicUrl(filePath)

      const newAsset: TestAsset = {
        asset_type: 'screenshot',
        asset_url: publicUrl,
        asset_name: file.name,
        display_order: assets.length
      }

      setAssets([...assets, newAsset])
      return publicUrl
    } catch (error) {
      console.error('Error uploading file:', error)
      toast.error('Failed to upload file')
      return null
    } finally {
      setUploadingFile(false)
    }
  }

  // Remove asset
  const removeAsset = (index: number) => {
    setAssets(assets.filter((_, i) => i !== index))
  }

  // Add question
  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: '',
        question_type: 'text',
        question_order: questions.length,
        is_required: true
      }
    ])
  }

  // Update question
  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const newQuestions = [...questions]
    newQuestions[index] = { ...newQuestions[index], [field]: value }
    setQuestions(newQuestions)
  }

  // Remove question
  const removeQuestion = (index: number) => {
    if (questions.length === 1) return // Keep at least one question
    setQuestions(questions.filter((_, i) => i !== index))
  }

  // Save as draft
  const saveDraft = async () => {
    if (!user || !title.trim()) {
      toast.error('Please enter a test title')
      return
    }

    try {
      setLoading(true)

      // Create test
      const { data: testData, error: testError } = await supabase
        .from('tests')
        .insert({
          founder_id: user.id,
          title,
          description,
          requirements,
          test_type: testType,
          status: 'draft',
          num_testers_needed: testType === 'deep_dive' ? 1 : numTesters,
          price_per_tester: pricing.pricePerTester,
          total_price: pricing.founderPrice,
          required_segments: [],
          required_devices: [],
          required_countries: []
        })
        .select()
        .single()

      if (testError) throw testError

      // Insert assets
      if (assets.length > 0) {
        const assetsToInsert = assets.map(asset => ({
          test_id: testData.id,
          ...asset
        }))

        const { error: assetsError } = await supabase
          .from('test_assets')
          .insert(assetsToInsert)

        if (assetsError) throw assetsError
      }

      // Insert questions
      const validQuestions = questions.filter(q => q.question_text.trim())
      if (validQuestions.length > 0) {
        const questionsToInsert = validQuestions.map((q, index) => ({
          test_id: testData.id,
          question_text: q.question_text,
          question_type: q.question_type,
          question_order: index,
          options: q.options,
          is_required: q.is_required
        }))

        const { error: questionsError } = await supabase
          .from('test_questions')
          .insert(questionsToInsert)

        if (questionsError) throw questionsError
      }

      toast.success('Test saved as draft!')
      router.push('/founder/dashboard')
    } catch (error) {
      console.error('Error saving draft:', error)
      toast.error('Failed to save draft')
    } finally {
      setLoading(false)
    }
  }

  // Proceed to payment
  const proceedToPayment = () => {
    // TODO: Implement Stripe payment integration
    toast('Payment integration coming soon! Saving as draft...', { icon: '💳' })
    saveDraft()
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/founder/dashboard"
            className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Create New Test
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Get instant UX feedback from real users in minutes
          </p>
        </div>

        {/* Test Type Selection */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Select Test Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Basic Survey */}
            <button
              onClick={() => { setTestType('basic_survey'); setNumTesters(10); }}
              className={`p-6 rounded-lg border-2 text-left transition-all ${
                testType === 'basic_survey'
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <FileImage className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Basic Survey
                  </h3>
                  <p className="text-sm text-gray-500">10 testers • $49</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Simple questionnaire, 10 testers, text responses only. Quick validation.
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-4 h-4" />
                <span>48-hour delivery</span>
              </div>
            </button>

            {/* Video Insights */}
            <button
              onClick={() => { setTestType('video_insights'); setNumTesters(10); }}
              className={`p-6 rounded-lg border-2 text-left transition-all ${
                testType === 'video_insights'
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Video Insights
                  </h3>
                  <p className="text-sm text-gray-500">10 testers • $149</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Screen + audio recording, 10 testers, AI-powered insights included.
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-4 h-4" />
                <span>24-hour delivery</span>
              </div>
            </button>

            {/* Deep Dive */}
            <button
              onClick={() => { setTestType('deep_dive'); setNumTesters(20); }}
              className={`p-6 rounded-lg border-2 text-left transition-all ${
                testType === 'deep_dive'
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Deep Dive
                  </h3>
                  <p className="text-sm text-gray-500">20 testers • $299</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Premium testing with 20 expert testers, advanced analytics, and priority support.
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-4 h-4" />
                <span>12-hour express delivery</span>
              </div>
            </button>
          </div>
        </div>

        {/* Test Details */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Test Details
          </h2>
          
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Test Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Test our new checkout flow"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you want testers to focus on..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Requirements */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Testing Requirements
              </label>
              <textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Any specific instructions or requirements for testers..."
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Number of Testers */}
            {testType !== 'deep_dive' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Testers
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="3"
                    max="10"
                    value={numTesters}
                    onChange={(e) => setNumTesters(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 min-w-[3rem] text-center">
                    {numTesters}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  More testers = more diverse feedback
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Assets */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Upload Prototype or Assets
          </h2>

          {/* Asset Type Selector */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setAssetType('url')}
              className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base flex-1 sm:flex-initial justify-center min-w-0 ${
                assetType === 'url'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <LinkIcon className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">URL</span>
            </button>
            <button
              onClick={() => setAssetType('screenshot')}
              className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base flex-1 sm:flex-initial justify-center min-w-0 ${
                assetType === 'screenshot'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <FileImage className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">Upload File</span>
            </button>
            <button
              onClick={() => setAssetType('figma')}
              className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base flex-1 sm:flex-initial justify-center min-w-0 ${
                assetType === 'figma'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <Figma className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">Figma</span>
            </button>
          </div>

          {/* URL or Figma Input */}
          {(assetType === 'url' || assetType === 'figma') && (
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <input
                type="url"
                value={assetInput}
                onChange={(e) => setAssetInput(e.target.value)}
                placeholder={assetType === 'figma' ? 'Paste Figma link...' : 'Paste URL...'}
                className="flex-1 px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
              <button
                onClick={addAsset}
                disabled={!assetInput.trim()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base whitespace-nowrap"
              >
                <Plus className="w-4 h-4 flex-shrink-0" />
                Add
              </button>
            </div>
          )}

          {/* File Upload */}
          {assetType === 'screenshot' && (
            <div className="mb-4">
              <label className="block">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    {uploadingFile ? 'Uploading...' : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) uploadFile(file)
                    }}
                    className="hidden"
                    disabled={uploadingFile}
                  />
                </div>
              </label>
            </div>
          )}

          {/* Assets List */}
          {assets.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Added Assets ({assets.length})
              </h3>
              {assets.map((asset, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {asset.asset_type === 'url' && <LinkIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                    {asset.asset_type === 'screenshot' && <FileImage className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                    {asset.asset_type === 'figma' && <Figma className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {asset.asset_name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {asset.asset_url}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeAsset(index)}
                    className="ml-2 p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Questions */}
        {testType !== 'deep_dive' && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Questions
              </h2>
              <button
                onClick={addQuestion}
                className="px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg flex items-center gap-2 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Question
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((question, index) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Question {index + 1}
                    </span>
                    {questions.length > 1 && (
                      <button
                        onClick={() => removeQuestion(index)}
                        className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <textarea
                      value={question.question_text}
                      onChange={(e) => updateQuestion(index, 'question_text', e.target.value)}
                      placeholder="What do you want to know?"
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                    />

                    <div className="flex gap-4">
                      <select
                        value={question.question_type}
                        onChange={(e) => updateQuestion(index, 'question_type', e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                      >
                        <option value="text">Text Response</option>
                        <option value="rating">Rating (1-5)</option>
                        <option value="yes_no">Yes/No</option>
                        <option value="multiple_choice">Multiple Choice</option>
                      </select>

                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={question.is_required}
                          onChange={(e) => updateQuestion(index, 'is_required', e.target.checked)}
                          className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          Required
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pricing Summary */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg shadow-md p-6 mb-6 border border-indigo-200 dark:border-indigo-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Pricing Summary
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">
                {testType === 'deep_dive' ? '1 tester' : `${numTesters} testers`} × ${pricing.pricePerTester.toFixed(2)}
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                ${(pricing.pricePerTester * (testType === 'deep_dive' ? 1 : numTesters)).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">Platform fee</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                ${(pricing.founderPrice - (pricing.pricePerTester * (testType === 'deep_dive' ? 1 : numTesters))).toFixed(2)}
              </span>
            </div>
            <div className="border-t border-indigo-200 dark:border-indigo-700 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  Total
                </span>
                <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  ${pricing.founderPrice}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={saveDraft}
            disabled={loading || !title.trim()}
            className="flex-1 px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : 'Save as Draft'}
          </button>
          <button
            onClick={proceedToPayment}
            disabled={loading || !title.trim() || assets.length === 0}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <DollarSign className="w-5 h-5" />
            {loading ? 'Processing...' : `Pay $${pricing.founderPrice} & Launch Test`}
          </button>
        </div>

        <p className="text-sm text-gray-500 text-center mt-4">
          By proceeding, you agree to our terms of service and refund policy
        </p>
      </div>
    </div>
  )
}
