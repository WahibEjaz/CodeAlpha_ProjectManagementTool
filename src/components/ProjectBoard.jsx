import { useState, useEffect } from 'react'
import { ref, onValue, push, remove, update } from 'firebase/database'
import { db } from '../firebase'
import TaskCard from './TaskCard'

const COLUMNS = ['To Do', 'In Progress', 'Done']

export default function ProjectBoard({ project, user, onBack }) {
  const [tasks, setTasks] = useState([])
  const [showNewTask, setShowNewTask] = useState(null)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('medium')
  const [newTaskDue, setNewTaskDue] = useState('')

  useEffect(() => {
    const tasksRef = ref(db, `tasks/${user.uid}/${project.id}`)
    onValue(tasksRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setTasks(list)
      } else {
        setTasks([])
      }
    })
  }, [project.id, user.uid])

  const createTask = async (column) => {
    if (!newTaskTitle.trim()) return
    const tasksRef = ref(db, `tasks/${user.uid}/${project.id}`)
    await push(tasksRef, {
      title: newTaskTitle,
      column,
      priority: newTaskPriority,
      dueDate: newTaskDue,
      comments: [],
      createdAt: Date.now()
    })
    setNewTaskTitle('')
    setNewTaskPriority('medium')
    setNewTaskDue('')
    setShowNewTask(null)
  }

  const moveTask = async (taskId, newColumn) => {
    await update(ref(db, `tasks/${user.uid}/${project.id}/${taskId}`), { column: newColumn })
  }

  const deleteTask = async (taskId) => {
    await remove(ref(db, `tasks/${user.uid}/${project.id}/${taskId}`))
  }

  const priorityColor = { low: 'bg-green-500', medium: 'bg-yellow-500', high: 'bg-red-500' }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition">← Back</button>
        <div className={`w-3 h-3 rounded-full ${project.color}`} />
        <h1 className="text-xl font-bold">{project.name}</h1>
      </nav>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map(column => {
          const columnTasks = tasks.filter(t => t.column === column)
          return (
            <div key={column} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-gray-200">{column}</h2>
                  <span className="bg-gray-700 text-gray-400 text-xs px-2 py-0.5 rounded-full">
                    {columnTasks.length}
                  </span>
                </div>
                <button onClick={() => setShowNewTask(column)}
                  className="text-gray-400 hover:text-white text-xl transition">+</button>
              </div>

              {showNewTask === column && (
                <div className="bg-gray-700 p-3 rounded-lg mb-3 space-y-2">
                  <input value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                    className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Task title..." autoFocus
                    onKeyDown={e => e.key === 'Enter' && createTask(column)} />
                  <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)}
                    className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none">
                    <option value="low">🟢 Low Priority</option>
                    <option value="medium">🟡 Medium Priority</option>
                    <option value="high">🔴 High Priority</option>
                  </select>
                  <input type="date" value={newTaskDue} onChange={e => setNewTaskDue(e.target.value)}
                    className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none" />
                  <div className="flex gap-2">
                    <button onClick={() => createTask(column)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 py-2 rounded-lg text-sm transition">
                      Add Task
                    </button>
                    <button onClick={() => setShowNewTask(null)}
                      className="flex-1 bg-gray-600 hover:bg-gray-500 py-2 rounded-lg text-sm transition">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {columnTasks.map(task => (
                  <TaskCard key={task.id} task={task} user={user} project={project}
                    columns={COLUMNS} onMove={moveTask} onDelete={deleteTask}
                    priorityColor={priorityColor} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}