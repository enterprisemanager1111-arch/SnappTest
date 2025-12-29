'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  MessageCircle,
  Send,
  Search,
  User,
  Loader2,
  ChevronLeft,
  Circle
} from 'lucide-react'
import { ResponseMessage, Profile, TestResponse, Test, TesterProfile } from '@/lib/types/database.types'
import toast from 'react-hot-toast'

interface ConversationWithDetails {
  tester: TesterProfile & { profiles?: Profile }
  messages: ResponseMessage[]
  lastMessage: ResponseMessage | null
  unreadCount: number
  responses: TestResponse[]
  tests: Test[]
}

export default function FounderMessagesPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([])
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithDetails | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/signin')
        return
      }
      if (profile && profile.role !== 'founder') {
        router.push('/')
        return
      }
      fetchConversations()
    }
  }, [user, profile, authLoading, router])

  useEffect(() => {
    if (selectedConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      markMessagesAsRead(selectedConversation)
    }
  }, [selectedConversation?.messages])

  const fetchConversations = async () => {
    if (!user) return

    try {
      setLoading(true)

      // Fetch all responses to founder's tests that have messages
      const { data: responsesData, error: responsesError } = await supabase
        .from('test_responses')
        .select(`
          *,
          test:tests!inner(*),
          tester:tester_profiles(*, profiles(*)),
          response_messages(*)
        `)
        .eq('test.founder_id', user.id)
        .order('updated_at', { ascending: false })

      if (responsesError) throw responsesError

      // Filter to only responses with messages
      const responsesWithMessages = (responsesData || [])
        .filter((r: any) => r.response_messages && r.response_messages.length > 0)

      // Group by tester_id
      const groupedByTester = new Map<string, ConversationWithDetails>()

      responsesWithMessages.forEach((response: any) => {
        const testerId = response.tester_id

        if (!testerId) return

        const messages = response.response_messages.sort(
          (a: ResponseMessage, b: ResponseMessage) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        )

        if (!groupedByTester.has(testerId)) {
          groupedByTester.set(testerId, {
            tester: response.tester,
            messages: [...messages],
            lastMessage: null,
            unreadCount: 0,
            responses: [response],
            tests: [response.test]
          })
        } else {
          const existing = groupedByTester.get(testerId)!
          existing.messages.push(...messages)
          existing.responses.push(response)
          if (!existing.tests.find(t => t.id === response.test.id)) {
            existing.tests.push(response.test)
          }
        }
      })

      // Process each grouped conversation
      const conversationsWithMessages: ConversationWithDetails[] = Array.from(groupedByTester.values())
        .map(conv => {
          // Sort all messages by date
          const sortedMessages = conv.messages.sort(
            (a: ResponseMessage, b: ResponseMessage) =>
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          )

          const lastMessage = sortedMessages[sortedMessages.length - 1] || null
          const unreadCount = sortedMessages.filter(
            (m: ResponseMessage) => m.sender_role === 'tester' && !m.is_read
          ).length

          return {
            ...conv,
            messages: sortedMessages,
            lastMessage,
            unreadCount
          }
        })
        // Sort by last message date
        .sort((a, b) => {
          if (!a.lastMessage || !b.lastMessage) return 0
          return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
        })

      setConversations(conversationsWithMessages)
    } catch (error: any) {
      console.error('Error fetching conversations:', error)
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }

  const markMessagesAsRead = async (conversation: ConversationWithDetails) => {
    try {
      // Mark all messages from this tester as read across all responses
      const responseIds = conversation.responses.map(r => r.id)

      await supabase
        .from('response_messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .in('response_id', responseIds)
        .eq('sender_role', 'tester')
        .eq('is_read', false)

      // Update local state
      setConversations(prev =>
        prev.map(c =>
          c.tester.id === conversation.tester.id
            ? { ...c, unreadCount: 0, messages: c.messages.map(m => ({ ...m, is_read: true })) }
            : c
        )
      )
    } catch (error) {
      console.error('Error marking messages as read:', error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return

    setSendingMessage(true)
    try {
      // Send to the most recent response (last one in the list)
      const mostRecentResponse = selectedConversation.responses[selectedConversation.responses.length - 1]

      const { data, error } = await supabase
        .from('response_messages')
        .insert({
          response_id: mostRecentResponse.id,
          sender_id: user.id,
          sender_role: 'founder',
          message_text: newMessage.trim()
        })
        .select()
        .single()

      if (error) throw error

      // Update local state
      const newMsg = data as ResponseMessage
      setConversations(prev =>
        prev.map(c =>
          c.tester.id === selectedConversation.tester.id
            ? {
              ...c,
              messages: [...c.messages, newMsg],
              lastMessage: newMsg
            }
            : c
        )
      )
      setSelectedConversation(prev =>
        prev
          ? {
            ...prev,
            messages: [...prev.messages, newMsg],
            lastMessage: newMsg
          }
          : null
      )
      setNewMessage('')
    } catch (error: any) {
      console.error('Error sending message:', error)
      toast.error(error.message || 'Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const filteredConversations = conversations.filter(c => {
    if (!searchQuery) return true
    const testerName = c.tester?.profiles?.full_name?.toLowerCase() || ''
    const testTitles = c.tests.map(t => t?.title?.toLowerCase() || '').join(' ')
    const query = searchQuery.toLowerCase()
    return testerName.includes(query) || testTitles.includes(query)
  })

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col h-[calc(100vh-96px)] lg:h-[calc(100vh-64px)]">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Messages
          {totalUnread > 0 && (
            <span className="ml-3 px-2.5 py-1 text-sm bg-red-500 text-white rounded-full">
              {totalUnread} unread
            </span>
          )}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Communicate with testers about your tests
        </p>
      </div>

      <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 h-full flex overflow-hidden">
        {/* Conversations List */}
        <div className={`w-full md:w-96 border-r border-gray-200 dark:border-gray-800 flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          {/* Search */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-gray-800 border-0 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
                <MessageCircle className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-center font-medium">No conversations yet</p>
                <p className="text-sm text-center mt-1 opacity-70">
                  Messages from testers will appear here
                </p>
              </div>
            ) : (
              filteredConversations.map(conversation => (
                <button
                  key={conversation.tester.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left ${selectedConversation?.tester.id === conversation.tester.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/20'
                    : ''
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {conversation.tester?.profiles?.avatar_url ? (
                        <img
                          src={conversation.tester.profiles.avatar_url}
                          alt=""
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        conversation.tester?.profiles?.full_name?.[0]?.toUpperCase() || <User className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className='w-full flex items-center justify-between gap-2'>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {conversation.tester?.profiles?.full_name || 'Anonymous Tester'}
                          </h3>
                          {conversation.unreadCount > 0 && (
                            <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate mt-0.5">
                          {conversation.tests.length === 1
                            ? conversation.tests[0]?.title
                            : `${conversation.tests.length} tests`
                          }
                        </p>
                      </div>
                      <div className='w-full flex items-center justify-between gap-2'>
                        {conversation.lastMessage && (
                          <p className={`text-sm mt-1 truncate ${conversation.unreadCount > 0
                            ? 'text-gray-900 dark:text-white font-medium'
                            : 'text-gray-500'
                            }`}>
                            {conversation.lastMessage.sender_role === 'founder' && 'You: '}
                            {conversation.lastMessage.message_text}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          {conversation.lastMessage &&
                            new Date(conversation.lastMessage.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          {!selectedConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8">
              <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <MessageCircle className="w-10 h-10 opacity-50" />
              </div>
              <p className="text-lg font-medium">Select a conversation</p>
              <p className="text-sm mt-1 opacity-70">Choose a conversation to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 bg-white dark:bg-gray-900">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                  {selectedConversation.tester?.profiles?.avatar_url ? (
                    <img
                      src={selectedConversation.tester.profiles.avatar_url}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    selectedConversation.tester?.profiles?.full_name?.[0]?.toUpperCase() || (
                      <User className="w-5 h-5" />
                    )
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-900 dark:text-white truncate">
                    {selectedConversation.tester?.profiles?.full_name || 'Anonymous Tester'}
                  </h2>
                  <p className="text-sm text-gray-500 truncate">
                    {selectedConversation.tests.length === 1
                      ? selectedConversation.tests[0]?.title
                      : `${selectedConversation.tests.length} tests`
                    }
                  </p>
                </div>
                {selectedConversation.tests.length === 1 && (
                  <button
                    onClick={() => router.push(`/founder/tests/${selectedConversation.tests[0]?.id}`)}
                    className="px-3 py-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                  >
                    View Test
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-950">
                {selectedConversation.messages.map((message, index) => {
                  const isCurrentUser = message.sender_role === 'founder'
                  const showDate =
                    index === 0 ||
                    new Date(message.created_at).toDateString() !==
                    new Date(selectedConversation.messages[index - 1].created_at).toDateString()

                  return (
                    <div key={message.id}>
                      {showDate && (
                        <div className="flex items-center justify-center my-4">
                          <span className="px-3 py-1 bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                            {new Date(message.created_at).toLocaleDateString(undefined, {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      )}
                      <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${isCurrentUser
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-md'
                            : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md shadow-sm border border-gray-100 dark:border-gray-700'
                            }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">
                            {message.message_text}
                          </p>
                          <p
                            className={`text-xs mt-1 ${isCurrentUser ? 'text-white/60' : 'text-gray-400'
                              }`}
                          >
                            {new Date(message.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="flex gap-3 items-end">
                  <div className="flex-1 relative">
                    <textarea
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Type a message..."
                      rows={1}
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border-0 rounded-2xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none max-h-32"
                      style={{ minHeight: '48px' }}
                      onInput={e => {
                        const target = e.target as HTMLTextAreaElement
                        target.style.height = 'auto'
                        target.style.height = Math.min(target.scrollHeight, 128) + 'px'
                      }}
                    />
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                    className="flex-shrink-0 p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                  >
                    {sendingMessage ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {/* <p className="text-xs text-gray-400 mt-2 text-center">
                  Press Enter to send, Shift+Enter for new line
                </p> */}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

