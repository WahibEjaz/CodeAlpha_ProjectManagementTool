import { useState } from 'react'
import { Trash } from '@phosphor-icons/react'
import { COLUMNS, PRIORITIES } from '../lib/board'
import { useBoards, useSession } from '../store/session'
import Dialog from './Dialog'

function Comments({ projectId, task }) {
  const { user } = useSession()
  const { addComment } = useBoards()
  const [text, setText] = useState('')

  const add = event => {
    event.preventDefault()
    if (!text.trim()) return
    addComment(projectId, task.id, { text: text.trim(), author: user.name, createdAt: Date.now() })
    setText('')
  }

  return (
    <section className="mt-6 border-t border-gray-600 pt-5">
      <h3 className="mb-3 font-semibold">Comments</h3>
      <ul className="mb-3 space-y-2">
        {task.comments.map(c => (
          <li key={c.id} className="rounded-lg bg-gray-700 p-3 text-sm wrap-anywhere"><b className="text-blue-200">{c.author}</b><br />{c.text}</li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input className="input" aria-label="New comment" value={text} onChange={e => setText(e.target.value)} maxLength={400} />
        <button type="submit" className="btn btn-quiet">Add</button>
      </form>
    </section>
  )
}

// Without a task it makes a new one in the given column
export default function TaskDialog({ projectId, people, task, column, onClose }) {
  const { addTask, updateTask, removeTask } = useBoards()
  const [form, setForm] = useState({
    title: task?.title ?? '',
    column: task?.column ?? column,
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ?? '',
    person: people.some(p => p.id === task?.person) ? task.person : '',
  })
  const set = event => setForm(f => ({ ...f, [event.target.name]: event.target.value }))

  const save = event => {
    event.preventDefault()
    const values = { ...form, title: form.title.trim() }
    if (!values.title) return
    const now = Date.now()
    if (!task) addTask(projectId, { ...values, createdAt: now, order: now })
    else updateTask(projectId, task.id, values.column === task.column ? values : { ...values, order: now })
    onClose()
  }

  return (
    <Dialog title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <label className="block">
          <span className="label">Title</span>
          <input name="title" className="input" value={form.title} onChange={set} maxLength={120} required autoFocus={!task} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="label">Column</span>
            <select name="column" className="input" value={form.column} onChange={set}>{COLUMNS.map(c => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="block">
            <span className="label">Priority</span>
            <select name="priority" className="input" value={form.priority} onChange={set}>
              {Object.entries(PRIORITIES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="label">Due date (optional)</span>
          <input name="dueDate" type="date" className="input" value={form.dueDate} onChange={set} />
        </label>
        {people.length > 1 && (
          <label className="block">
            <span className="label">Who does it?</span>
            <select name="person" className="input" value={form.person} onChange={set}>
              <option value="">Nobody yet</option>
              {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        )}
        <div className="flex gap-3 pt-1">
          {task && <button type="button" className="btn btn-quiet" onClick={() => { removeTask(projectId, task.id); onClose() }}><Trash size={18} /> Delete</button>}
          <button type="submit" className="btn btn-main flex-1">{task ? 'Save' : 'Add task'}</button>
        </div>
      </form>
      {task && <Comments projectId={projectId} task={task} />}
    </Dialog>
  )
}
