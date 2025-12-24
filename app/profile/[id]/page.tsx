'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  User,
  Lock,
  MapPin,
  Calendar,
  Star,
  Award,
  Smartphone,
  TestTube,
  CheckCircle,
  ArrowLeft,
  Loader2,
  Building2
} from 'lucide-react'
import { Profile, TesterProfile } from '@/lib/types/database.types'

interface PublicProfileData {
  profile: Profile
  testerProfile?: TesterProfile
  canView: boolean
  isPrivate: boolean
  isOwner: boolean
  // Computed stats from test_responses (more accurate than stored values)
  computedTestsCompleted?: number
  computedTestsApproved?: number
}

export default function PublicProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { user, profile: currentUserProfile, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState<PublicProfileData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const profileId = params.id as string

  useEffect(() => {
    if (profileId) {
      fetchProfile()
    }
  }, [profileId, user])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch the profile
      const { data: profileResult, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileId)
        .single()

      if (profileError) {
        if (profileError.code === 'PGRST116') {
          setError('Profile not found')
        } else {
          throw profileError
        }
        return
      }

      const targetProfile = profileResult as Profile
      const isOwner = user?.id === profileId
      const isPublic = targetProfile.is_public ?? true

      // Check if current user can view this profile
      let canView = isPublic || isOwner

      // If the viewer is a founder and target is a tester, check for proposal relationship
      if (!canView && user && currentUserProfile?.role === 'founder' && targetProfile.role === 'tester') {
        // Check for proposal/offer/response relationship
        const { data: hasRelationship } = await supabase.rpc('can_view_profile', {
          viewer_id: user.id,
          target_profile_id: profileId
        })
        
        // If RPC doesn't exist, check manually
        if (hasRelationship === undefined) {
          // Check for proposal relationship
          const { data: proposalCheck } = await supabase
            .from('test_proposals')
            .select('id, test:tests!inner(founder_id)')
            .eq('tester_id', profileId)
            .eq('test.founder_id', user.id)
            .limit(1)

          const { data: offerCheck } = await supabase
            .from('test_offers')
            .select('id, test:tests!inner(founder_id)')
            .eq('tester_id', profileId)
            .eq('test.founder_id', user.id)
            .limit(1)

          const { data: responseCheck } = await supabase
            .from('test_responses')
            .select('id, test:tests!inner(founder_id)')
            .eq('tester_id', profileId)
            .eq('test.founder_id', user.id)
            .limit(1)

          canView = !!(proposalCheck && proposalCheck.length > 0) || 
                    !!(offerCheck && offerCheck.length > 0) || 
                    !!(responseCheck && responseCheck.length > 0)
        } else {
          canView = hasRelationship
        }
      }

      // If profile is a tester and can view, fetch tester profile
      let testerProfile: TesterProfile | undefined
      if (targetProfile.role === 'tester' && canView) {
        const { data: testerData, error: testerError } = await supabase
          .from('tester_profiles')
          .select('*')
          .eq('id', profileId)
          .single()

        if (testerError) {
          console.error('Error fetching tester profile:', testerError)
        }

        if (testerData) {
          testerProfile = testerData
        }
      }

      // Compute actual stats from test_responses for testers (more accurate than stored values)
      let computedTestsCompleted = 0
      let computedTestsApproved = 0
      if (targetProfile.role === 'tester' && canView) {
        // Count responses with status 'approved' or 'completed' (completed = approved + paid)
        const { data: approvedCompletedResponses } = await supabase
          .from('test_responses')
          .select('id, status')
          .eq('tester_id', profileId)
          .in('status', ['approved', 'completed'])
        
        computedTestsCompleted = approvedCompletedResponses?.length || 0
        computedTestsApproved = approvedCompletedResponses?.length || 0
      }

      setProfileData({
        profile: targetProfile,
        testerProfile,
        canView,
        isPrivate: !isPublic,
        isOwner,
        computedTestsCompleted,
        computedTestsApproved
      })
    } catch (error: any) {
      console.error('Error fetching profile:', error)
      setError(error.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error || !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <User className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Profile Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error || 'This profile does not exist or has been removed.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    )
  }

  // If profile is private and viewer can't see it
  if (!profileData.canView) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
            <Lock className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Private Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            This profile is set to private. The user has chosen not to share their profile publicly.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    )
  }

  const { profile, testerProfile, isOwner, computedTestsCompleted, computedTestsApproved } = profileData
  const isTester = profile.role === 'tester'
  const isFounder = profile.role === 'founder'

  // Use computed values (from test_responses) if available, fallback to stored values
  const testsCompleted = computedTestsCompleted ?? testerProfile?.total_tests_completed ?? 0
  const testsApproved = computedTestsApproved ?? testerProfile?.total_tests_approved ?? 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Avatar */}
            <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center text-white text-5xl font-bold overflow-hidden border-4 border-white/30 flex-shrink-0">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                profile.full_name?.[0]?.toUpperCase() || <User className="w-12 h-12" />
              )}
            </div>

            {/* Profile Info */}
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold text-white mb-2">
                {profile.full_name}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                  isTester 
                    ? 'bg-green-500/20 text-green-100' 
                    : 'bg-blue-500/20 text-blue-100'
                }`}>
                  {isTester ? <TestTube className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  {isTester ? 'Tester' : 'Publisher'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/70 text-sm">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(profile.created_at).toLocaleDateString(undefined, {
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              
              {isOwner && (
                <Link
                  href={isTester ? '/tester/profile' : '/founder/profile'}
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors text-sm"
                >
                  Edit Profile
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tester-specific content */}
        {isTester && testerProfile && (
          <div className="space-y-6">
            {/* Statistics */}
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-500" />
                Statistics
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-3xl font-bold text-yellow-500">
                    <Star className="w-6 h-6" />
                    {testerProfile.quality_score?.toFixed(1) || '5.0'}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Quality Score</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-500">
                    {testsCompleted}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Tests Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-500">
                    {testsApproved}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Tests Approved</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-indigo-500">
                    {testsCompleted > 0 
                      ? Math.round((testsApproved / testsCompleted) * 100)
                      : 100}%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Approval Rate</p>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-500" />
                About
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {testerProfile.location_country && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {[testerProfile.location_city, testerProfile.location_country]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>
                  </div>
                )}
                {testerProfile.primary_device && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Smartphone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Primary Device</p>
                      <p className="font-medium text-gray-900 dark:text-white capitalize">
                        {testerProfile.primary_device}
                      </p>
                    </div>
                  </div>
                )}
                {testerProfile.age_range && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Age Range</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {testerProfile.age_range}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <CheckCircle className={`w-5 h-5 ${testerProfile.is_available ? 'text-green-500' : 'text-gray-400'}`} />
                  <div>
                    <p className="text-sm text-gray-500">Availability</p>
                    <p className={`font-medium ${testerProfile.is_available ? 'text-green-600 dark:text-green-400' : 'text-gray-500'}`}>
                      {testerProfile.is_available ? 'Available for testing' : 'Not available'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Segments/Tags */}
              {testerProfile.segments && testerProfile.segments.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 mb-2">Expertise</p>
                  <div className="flex flex-wrap gap-2">
                    {testerProfile.segments.map((segment, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm rounded-full"
                      >
                        {segment}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Founder-specific content */}
        {isFounder && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              About
            </h2>
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <TestTube className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Role</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  Publisher / App Creator
                </p>
              </div>
            </div>
            {profile.subscription_tier && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mt-3">
                <Award className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Plan</p>
                  <p className="font-medium text-gray-900 dark:text-white capitalize">
                    {profile.subscription_tier} Plan
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

