'use client'

import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { TesterProfile } from '@/lib/types/database.types'
import { User, Shield, Camera, Save, Mail, Calendar, Tag, Award, MapPin, Smartphone, Globe, Lock, Copy, ExternalLink } from 'lucide-react'
import { ProfileSkeleton } from '@/components/LoadingSkeleton'
import toast from 'react-hot-toast'

type TabType = 'information' | 'security'

export default function TesterProfilePage() {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('information')
  const [testerProfile, setTesterProfile] = useState<TesterProfile | null>(null)
  const [loading, setLoading] = useState(false)

  // Information form state
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [ageRange, setAgeRange] = useState('')
  const [gender, setGender] = useState('')
  const [locationCountry, setLocationCountry] = useState('')
  const [locationCity, setLocationCity] = useState('')
  const [primaryDevice, setPrimaryDevice] = useState('')
  const [payoutMethod, setPayoutMethod] = useState('')
  const [payoutEmail, setPayoutEmail] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [updatingPrivacy, setUpdatingPrivacy] = useState(false)

  // Security form state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  // Modals
  const [show2FAModal, setShow2FAModal] = useState(false)
  const [showLoginHistoryModal, setShowLoginHistoryModal] = useState(false)
  
  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [twoFactorLoading, setTwoFactorLoading] = useState(false)
  const [enrolling2FA, setEnrolling2FA] = useState(false)
  const [verifying2FA, setVerifying2FA] = useState(false)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [secret, setSecret] = useState<string | null>(null)
  const [factorId, setFactorId] = useState<string | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  
  // Disable 2FA state
  const [disabling2FA, setDisabling2FA] = useState(false)
  const [disableFactorId, setDisableFactorId] = useState<string | null>(null)
  const [disableVerificationCode, setDisableVerificationCode] = useState('')
  const [verifyingDisable2FA, setVerifyingDisable2FA] = useState(false)

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/signin')
        return
      }
      if (profile && profile.role !== 'tester') {
        router.push('/')
        return
      }
      fetchTesterProfile()
      check2FAStatus()
    }
  }, [user, profile, authLoading, router])

  const fetchTesterProfile = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tester_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) throw error
      setTesterProfile(data)

      // Initialize form with profile data
      if (profile) {
        setFullName(profile.full_name || '')
        setEmail(profile.email || '')
        setAvatarUrl(profile.avatar_url || '')
        setIsPublic(profile.is_public ?? true)
      }
      if (data) {
        setAgeRange(data.age_range || '')
        setGender(data.gender || '')
        setLocationCountry(data.location_country || '')
        setLocationCity(data.location_city || '')
        setPrimaryDevice(data.primary_device || '')
        setPayoutMethod(data.payout_method || '')
        setPayoutEmail(data.payout_email || '')
      }
    } catch (error) {
      console.error('Error fetching tester profile:', error)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          avatar_url: avatarUrl,
          is_public: isPublic,
        })
        .eq('id', user?.id)

      if (profileError) throw profileError

      // Update tester_profiles table
      const { error: testerError } = await supabase
        .from('tester_profiles')
        .update({
          age_range: ageRange || null,
          gender: gender || null,
          location_country: locationCountry || null,
          location_city: locationCity || null,
          primary_device: primaryDevice || null,
          payout_method: payoutMethod || null,
          payout_email: payoutEmail || null,
          is_public: isPublic,
        })
        .eq('id', user?.id)

      if (testerError) throw testerError

      await refreshProfile()
      toast.success('Profile updated successfully!')
      fetchTesterProfile()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleTogglePrivacy = async () => {
    setUpdatingPrivacy(true)
    try {
      const newValue = !isPublic
      
      // Update both profiles and tester_profiles tables
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_public: newValue })
        .eq('id', user?.id)

      if (profileError) throw profileError

      const { error: testerError } = await supabase
        .from('tester_profiles')
        .update({ is_public: newValue })
        .eq('id', user?.id)

      if (testerError) throw testerError

      setIsPublic(newValue)
      await refreshProfile()
      toast.success(newValue ? 'Profile is now public' : 'Profile is now private')
    } catch (error: any) {
      toast.error(error.message || 'Failed to update privacy setting')
    } finally {
      setUpdatingPrivacy(false)
    }
  }

  const copyProfileLink = () => {
    const profileUrl = `${window.location.origin}/profile/${user?.id}`
    navigator.clipboard.writeText(profileUrl)
    toast.success('Profile link copied to clipboard!')
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match')
      setLoading(false)
      return
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error

      toast.success('Password updated successfully!')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB')
      return
    }

    setUploadingAvatar(true)

    try {
      // Create unique file name
      const fileExt = file.name.split('.').pop()
      const fileName = `${user?.id}-${Date.now()}.${fileExt}`
      const filePath = `avatars/${fileName}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        })

      if (uploadError) throw uploadError

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user?.id)

      if (updateError) throw updateError

      setAvatarUrl(publicUrl)
      await refreshProfile()
      toast.success('Profile photo updated successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload photo')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const check2FAStatus = async () => {
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors()
      const totpFactor = factors?.totp?.find((factor: any) => factor.status === 'verified')
      setTwoFactorEnabled(!!totpFactor)
    } catch (error: any) {
      console.error('Error checking 2FA status:', error)
    }
  }

  const handleEnable2FA = async () => {
    setTwoFactorLoading(true)

    try {
      // Get website URL from environment or use current origin
      const websiteUrl = typeof window !== 'undefined' 
        ? window.location.origin 
        : process.env.NEXT_PUBLIC_SITE_URL || 'https://snapptest.com'
      
      // Extract domain name from URL (remove protocol and trailing slashes)
      const domain = websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0]
      const issuer = 'SnappTest'
      const accountName = user?.email || ''

      // Enroll with friendly name that includes email
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: accountName,
      })

      if (error) throw error

      if (data?.totp?.secret && data?.id) {
        const secret = data.totp.secret
        const id = data.id
        
        // Manually construct the TOTP URI with custom issuer and account information
        // Format: otpauth://totp/Issuer:Account?secret=SECRET&issuer=Issuer&algorithm=SHA1&digits=6&period=30
        const customUri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`
        
        // Generate QR code from the custom URI using QR code API
        // The QR code will contain: issuer name, user email, and the secret
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=${encodeURIComponent(customUri)}`
        
        setQrCode(qrCodeUrl)
        setSecret(secret)
        setFactorId(id)
        setEnrolling2FA(true)
      } else {
        throw new Error('Failed to generate 2FA secret')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to enable 2FA')
    } finally {
      setTwoFactorLoading(false)
    }
  }

  const handleVerify2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code')
      return
    }

    if (!factorId) {
      toast.error('No pending 2FA enrollment found. Please start the enrollment process again.')
      return
    }

    setVerifying2FA(true)

    try {
      // Create a challenge first
      const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: factorId,
      })

      if (challengeError) throw challengeError

      if (!challengeData?.id) {
        throw new Error('Failed to create verification challenge')
      }

      // Verify the code
      const { data, error } = await supabase.auth.mfa.verify({
        factorId: factorId,
        challengeId: challengeData.id,
        code: verificationCode,
      })

      if (error) throw error

      toast.success('2FA enabled successfully')
      setEnrolling2FA(false)
      setQrCode(null)
      setSecret(null)
      setFactorId(null)
      setVerificationCode('')
      await check2FAStatus()
    } catch (error: any) {
      toast.error(error.message || 'Invalid verification code')
    } finally {
      setVerifying2FA(false)
    }
  }

  const handleDisable2FA = async () => {
    setTwoFactorLoading(true)

    try {
      const { data: factors } = await supabase.auth.mfa.listFactors()
      const totpFactor = factors?.totp?.find((factor: any) => factor.status === 'verified')
      
      if (!totpFactor) {
        throw new Error('No active 2FA factor found')
      }

      // Store the factor ID and show verification form
      setDisableFactorId(totpFactor.id)
      setDisabling2FA(true)
      setDisableVerificationCode('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to initiate 2FA disable')
    } finally {
      setTwoFactorLoading(false)
    }
  }

  const handleVerifyDisable2FA = async () => {
    if (!disableVerificationCode || disableVerificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code')
      return
    }

    if (!disableFactorId) {
      toast.error('No 2FA factor found. Please try again.')
      return
    }

    setVerifyingDisable2FA(true)

    try {
      // Create a challenge first
      const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: disableFactorId,
      })

      if (challengeError) throw challengeError

      if (!challengeData?.id) {
        throw new Error('Failed to create verification challenge')
      }

      // Verify the code
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: disableFactorId,
        challengeId: challengeData.id,
        code: disableVerificationCode,
      })

      if (verifyError) throw verifyError

      // If verification successful, now unenroll the factor
      const { error: unenrollError } = await supabase.auth.mfa.unenroll({
        factorId: disableFactorId,
      })

      if (unenrollError) throw unenrollError

      toast.success('2FA disabled successfully')
      setDisabling2FA(false)
      setDisableFactorId(null)
      setDisableVerificationCode('')
      await check2FAStatus()
    } catch (error: any) {
      toast.error(error.message || 'Invalid verification code or failed to disable 2FA')
    } finally {
      setVerifyingDisable2FA(false)
    }
  }

  if (authLoading) {
    return <ProfileSkeleton />
  }

  if (!user || profile?.role !== 'tester') {
    return null
  }

  return (
    <div className="w-full mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Profile Settings
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Manage your account information and security settings
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('information')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
              activeTab === 'information'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <User className="w-5 h-5" />
              <span>Information</span>
            </div>
            {activeTab === 'information' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
              activeTab === 'security'
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Security</span>
            </div>
            {activeTab === 'security' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"></div>
            )}
          </button>
        </div>
      </div>

      {/* Information Tab */}
      {activeTab === 'information' && (
        <div className="space-y-6">
          {/* Privacy Settings Card */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              {isPublic ? <Globe className="w-5 h-5 text-green-500" /> : <Lock className="w-5 h-5 text-orange-500" />}
              Profile Visibility
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-gray-700 dark:text-gray-300">
                  {isPublic 
                    ? 'Your profile is public and can be viewed by anyone with the link. Publishers can see your profile even without the link if they send you a proposal.'
                    : 'Your profile is private. Only publishers who have sent you a proposal can view your profile.'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <code className="text-sm bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg text-gray-600 dark:text-gray-400 truncate max-w-xs">
                    {typeof window !== 'undefined' ? `${window.location.origin}/profile/${user?.id}` : ''}
                  </code>
                  <button
                    onClick={copyProfileLink}
                    className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    title="Copy link"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {isPublic && (
                    <a
                      href={`/profile/${user?.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                      title="View profile"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={handleTogglePrivacy}
                disabled={updatingPrivacy}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  isPublic
                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-900/50'
                    : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                } disabled:opacity-50`}
              >
                {updatingPrivacy ? (
                  <>Loading...</>
                ) : isPublic ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Make Private
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    Make Public
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Statistics Card */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Your Statistics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  {testerProfile?.quality_score || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Quality Score</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {testerProfile?.total_tests_completed || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  ${testerProfile?.total_earnings.toFixed(2) || '0.00'}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Earnings</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {testerProfile?.total_tests_approved || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Approved</p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-8">
            <div className="flex items-start gap-8 mb-8">
              <div className="flex flex-col items-center gap-4">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{fullName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <label className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors cursor-pointer">
                  <Camera className="w-4 h-4" />
                  {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
              </div>

              <form onSubmit={handleUpdateProfile} className="flex-1 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <span>Email Address</span>
                      </div>
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Age Range
                    </label>
                    <select
                      value={ageRange}
                      onChange={(e) => setAgeRange(e.target.value)}
                      className="modern-select w-full px-4 text-sm text-foreground"
                    >
                      <option value="">Select age range</option>
                      <option value="18-24">18-24</option>
                      <option value="25-34">25-34</option>
                      <option value="35-44">35-44</option>
                      <option value="45-54">45-54</option>
                      <option value="55+">55+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Gender
                    </label>
                    <input
                      type="text"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Enter your gender"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>Country</span>
                      </div>
                    </label>
                    <input
                      type="text"
                      value={locationCountry}
                      onChange={(e) => setLocationCountry(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Enter your country"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      value={locationCity}
                      onChange={(e) => setLocationCity(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Enter your city"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4" />
                        <span>Primary Device</span>
                      </div>
                    </label>
                    <select
                      value={primaryDevice}
                      onChange={(e) => setPrimaryDevice(e.target.value)}
                      className="modern-select w-full px-4 text-sm text-foreground"
                    >
                      <option value="">Select device</option>
                      <option value="ios">iOS</option>
                      <option value="android">Android</option>
                      <option value="desktop">Desktop</option>
                      <option value="tablet">Tablet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Payout Method
                    </label>
                    <select
                      value={payoutMethod}
                      onChange={(e) => setPayoutMethod(e.target.value)}
                      className="modern-select w-full px-4 text-sm text-foreground"
                    >
                      <option value="">Select payout method</option>
                      <option value="stripe">Stripe</option>
                      <option value="paypal">PayPal</option>
                      <option value="cashapp">Cash App</option>
                      <option value="venmo">Venmo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Payout Email
                    </label>
                    <input
                      type="email"
                      value={payoutEmail}
                      onChange={(e) => setPayoutEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Enter payout email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        <span>Role</span>
                      </div>
                    </label>
                    <input
                      type="text"
                      value={profile?.role || 'Tester'}
                      disabled
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed capitalize"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Member Since</span>
                      </div>
                    </label>
                    <input
                      type="text"
                      value={new Date(profile?.created_at || '').toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                      disabled
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-5 h-5" />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Change Password
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Update your password to keep your account secure
            </p>
          </div>

          <form onSubmit={handleUpdatePassword} className="w-full space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                placeholder="Enter new password"
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Must be at least 6 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                placeholder="Confirm new password"
                required
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Shield className="w-5 h-5" />
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Account Security
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {twoFactorEnabled ? 'Currently enabled' : 'Add an extra layer of security'}
                  </p>
                </div>
                {twoFactorEnabled ? (
                  <button 
                    onClick={handleDisable2FA}
                    disabled={twoFactorLoading}
                    className="px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors font-semibold disabled:opacity-50"
                  >
                    {twoFactorLoading ? 'Loading...' : 'Disable'}
                  </button>
                ) : (
                  <button 
                    onClick={handleEnable2FA}
                    disabled={twoFactorLoading}
                    className="px-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors font-semibold disabled:opacity-50"
                  >
                    {twoFactorLoading ? 'Loading...' : 'Enable'}
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Login History</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View your recent login activity</p>
                </div>
                <button 
                  onClick={() => setShowLoginHistoryModal(true)}
                  className="px-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors font-semibold"
                >
                  View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Enable Modal */}
      {enrolling2FA && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Enable Two-Factor Authentication
            </h3>
            <div className="space-y-4 mb-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </p>
              
              {/* QR Code */}
              <div className="flex justify-center p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
                {qrCode ? (
                  <img 
                    src={qrCode} 
                    alt="2FA QR Code" 
                    className="w-64 h-64 rounded-lg"
                  />
                ) : (
                  <div className="w-64 h-64 bg-white dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                    <div className="text-center">
                      <Shield className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                      <p className="text-xs text-gray-500 dark:text-gray-400">Generating QR Code...</p>
                    </div>
                  </div>
                )}
              </div>

              {secret && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Or enter this code manually:
                  </p>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <code className="text-sm text-gray-900 dark:text-white font-mono break-all">
                      {secret}
                    </code>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(secret)
                      toast.success('Secret key copied to clipboard!')
                    }}
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Copy to clipboard
                  </button>
                </div>
              )}

              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white text-center text-2xl font-mono tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                />
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  Enter the 6-digit code from your authenticator app
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setEnrolling2FA(false)
                  setVerificationCode('')
                  setQrCode(null)
                  setSecret(null)
                  setFactorId(null)
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleVerify2FA}
                disabled={verifying2FA || verificationCode.length !== 6}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {verifying2FA ? 'Verifying...' : 'Verify & Enable'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Disable Modal */}
      {disabling2FA && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Disable Two-Factor Authentication
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
              Enter the 6-digit code from your authenticator app to disable 2FA
            </p>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={disableVerificationCode}
                onChange={(e) => setDisableVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white text-center text-2xl font-mono tracking-widest"
                placeholder="000000"
                maxLength={6}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setDisabling2FA(false)
                  setDisableVerificationCode('')
                  setDisableFactorId(null)
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifyDisable2FA}
                disabled={verifyingDisable2FA || disableVerificationCode.length !== 6}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {verifyingDisable2FA ? 'Verifying...' : 'Verify & Disable'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login History Modal */}
      {showLoginHistoryModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Login History
            </h3>
            <div className="space-y-3 mb-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Current Session</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date().toLocaleString('en-US', { 
                        dateStyle: 'medium', 
                        timeStyle: 'short' 
                      })}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full">
                    Active
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center py-4">
                Full login history tracking is coming soon!
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowLoginHistoryModal(false)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
