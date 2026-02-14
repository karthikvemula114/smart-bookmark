// components/BookmarkItem.jsx
// Individual bookmark item with delete functionality

'use client'

import { useState } from 'react'

export default function BookmarkItem({ bookmark, onDelete }) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this bookmark?')) {
      return
    }

    setDeleting(true)
    await onDelete(bookmark.id)
    // Note: setDeleting(false) not needed as component will unmount
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
      <div className="flex-1 min-w-0 mr-4">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <h3 className="text-sm font-medium text-gray-900 truncate hover:text-blue-600">
            {bookmark.title}
          </h3>
          <p className="text-sm text-gray-500 truncate mt-1">
            {bookmark.url}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Added {formatDate(bookmark.created_at)}
          </p>
        </a>
      </div>

      <button
        onClick={handleDelete}
        disabled={deleting}
        className="flex-shrink-0 px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  )
}