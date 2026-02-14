// components/BookmarkList.jsx
// FALLBACK VERSION - Works without realtime using polling
// Use this ONLY if realtime won't work, so you can finish the project

'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useRef } from 'react'
import BookmarkItem from '@/components/BookmarkItem'

export default function BookmarkList({ userId }) {
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const supabase = createClient()
  const channelRef = useRef(null)
  const [realtimeActive, setRealtimeActive] = useState(false)
  const pollingIntervalRef = useRef(null)

  // Fetch bookmarks
  const fetchBookmarks = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setBookmarks(data || [])
      return data || []
    } catch (err) {
      console.error('❌ Error fetching bookmarks:', err)
      setError('Failed to load bookmarks')
      return []
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchBookmarks()
  }, [])

  // Try to set up real-time, fall back to polling if it fails
  useEffect(() => {
    console.log('🔌 Attempting real-time subscription...')

    const channelName = `bookmarks:${userId}`
    let subscriptionTimeout

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('📥 INSERT event received:', payload.new)
          setBookmarks((current) => {
            const exists = current.some(b => b.id === payload.new.id)
            if (exists) return current
            return [payload.new, ...current]
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('🗑️ DELETE event received:', payload.old.id)
          setBookmarks((current) =>
            current.filter((bookmark) => bookmark.id !== payload.old.id)
          )
        }
      )
      .subscribe((status) => {
        console.log('📡 Subscription status:', status)

        if (status === 'SUBSCRIBED') {
          console.log('✅ Real-time ACTIVE! Using WebSocket updates.')
          setRealtimeActive(true)
          // Clear timeout since subscription succeeded
          if (subscriptionTimeout) clearTimeout(subscriptionTimeout)
          // Stop polling since realtime is working
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current)
            pollingIntervalRef.current = null
          }
        } else if (status === 'TIMED_OUT' || status === 'CHANNEL_ERROR') {
          console.warn('⚠️ Real-time failed. Falling back to polling (refresh every 3 seconds)')
          setRealtimeActive(false)
          // Start polling as fallback
          startPolling()
        }
      })

    // Set timeout to detect if subscription never completes
    subscriptionTimeout = setTimeout(() => {
      if (!realtimeActive) {
        console.warn('⚠️ Real-time timeout. Starting polling fallback.')
        startPolling()
      }
    }, 5000) // Wait 5 seconds for realtime

    channelRef.current = channel

    return () => {
      if (subscriptionTimeout) clearTimeout(subscriptionTimeout)
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current).catch(() => {})
      }
    }
  }, [userId, supabase])

  // Polling fallback function
  const startPolling = () => {
    if (pollingIntervalRef.current) return // Already polling

    console.log('🔄 Starting polling mode (every 3 seconds)')
    pollingIntervalRef.current = setInterval(() => {
      fetchBookmarks()
    }, 3000) // Poll every 3 seconds
  }

  const handleDelete = async (bookmarkId) => {
    try {
      console.log('🗑️ Deleting bookmark:', bookmarkId)

      const { error: deleteError } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', bookmarkId)
        .eq('user_id', userId)

      if (deleteError) throw deleteError

      if (realtimeActive) {
        console.log('✅ Delete successful, waiting for real-time event...')
      } else {
        // Immediately update UI in polling mode
        console.log('✅ Delete successful, updating UI immediately')
        setBookmarks(current => current.filter(b => b.id !== bookmarkId))
      }
    } catch (err) {
      console.error('❌ Delete failed:', err)
      alert('Failed to delete bookmark. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="text-center text-gray-600">Loading bookmarks...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">{error}</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Your Bookmarks ({bookmarks.length})
        </h2>
        <div className="flex items-center gap-2 text-xs">
          {realtimeActive ? (
            <>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-600">Live</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-yellow-600">Polling</span>
            </>
          )}
        </div>
      </div>

      {!realtimeActive && (
        <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          ℹ️ Real-time sync unavailable. Auto-refreshing every 3 seconds.
        </div>
      )}

      {bookmarks.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
          <p className="mt-4 text-gray-600">No bookmarks yet</p>
          <p className="text-sm text-gray-500">Add your first bookmark using the form above</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bookmark) => (
            <BookmarkItem
              key={bookmark.id}
              bookmark={bookmark}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}