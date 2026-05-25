import { useState } from 'react'
import { ref, update } from 'firebase/database'
import { db } from '../firebase'
import { format } from 'date-fns'

export default function TaskCard({ task, user, project, columns, onMove, onDelete, priorityColor }) {
  const [expanded, setExpanded] = useState(false)
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState(task.comments || [])

  const addComment = async () => {
    if (!comment.trim()) return
    const newComment = {
      text: comment,
      author: user.displayName || user.email,
      createdAt: Date.now()
    }
    const updatedComments = [...comments, newComment]
    setComments(updatedComments)
    await update(ref(db, `tasks/${user.uid}/${project.id}/${task.id}`), {
      comments: updatedComments
    })
    setComment('')
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date()

  return (
    <div className="bg-gray-700 rounded-lg p-3 border border-gray-600 hover:border-gray-400 transition">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${priorityColor[task.priority]}`} />
          <h3 className="text-sm font-medium text-white">{task.title}</h3>
        </div>
        <button onClick={() => onDelete(task.id)}
          className="text-gray-500 hover:text-red-400 transition text-lg leading-none">×</button>
      </div>

      {task.dueDate && (
        <p className={`text-xs mb-2 ${isOverdue ? 'text-red-400' : 'text-gray-400'}`}>
          📅 {task.dueDate} {isOverdue && '(Overdue)'}
        </p>
      )}

      <div className="flex gap-1 mb-2 flex-wrap">
        {columns.filter(c => c !== task.column).map(col => (
          <button key={col} onClick={() => onMove(task.id, col)}
            className="text-xs bg-gray-600 hover:bg-blue-600 px-2 py-1 rounded transition">
            → {col}
          </button>
        ))}
      </div>

      <button onClick={() => setExpanded(!expanded)}
        className="text-xs text-gray-400 hover:text-white transition">
        💬 {comments.length} comment{comments.length !== 1 ? 's' : ''} {expanded ? '▲' : '▼'}
      </button>

      {expanded && (
        <div className="mt-3 space-y-2">
          {comments.map((c, i) => (
            <div key={i} className="bg-gray-800 p-2 rounded text-xs">
              <span className="text-blue-400 font-medium">{c.author}: </span>
              <span className="text-gray-300">{c.text}</span>
            </div>
          ))}
          <div className="flex gap-2">
            <input value={comment} onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
              className="flex-1 bg-gray-800 text-white px-2 py-1.5 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Add a comment..." />
            <button onClick={addComment}
              className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-xs transition">
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  )
}