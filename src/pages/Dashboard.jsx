import { useEffect, useState } from 'react'
import { Kanban, PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import Dialog from '../components/Dialog'
import Header from '../components/Header'
import { COLORS } from '../lib/board'
import { isOverdue } from '../lib/dates'
import { useBoards } from '../store/session'

function ProjectDialog({ project, onClose }) {
  const { projects, addProject, renameProject } = useBoards()
  const navigate = useNavigate()
  const [name, setName] = useState(project?.name ?? '')

  const save = async event => {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return
    onClose()
    if (project) { renameProject(project.id, clean); return }
    const id = await addProject({ name: clean, createdAt: Date.now(), color: COLORS[projects.length % COLORS.length] })
    if (id) navigate(`/project/${id}`)
  }

  return (
    <Dialog title={project ? 'Rename project' : 'New project'} onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        <label className="block">
          <span className="label">Name</span>
          <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={60} required autoFocus />
        </label>
        <button type="submit" className="btn btn-main w-full">{project ? 'Save name' : 'Create project'}</button>
      </form>
    </Dialog>
  )
}

function DeleteDialog({ project, count, onClose }) {
  const { removeProject } = useBoards()
  return (
    <Dialog title={`Delete ${project.name}?`} onClose={onClose}>
      <p className="mb-5 text-gray-300">{count > 0 ? `Its ${count === 1 ? 'task is' : `${count} tasks are`} deleted too.` : 'It has no tasks.'} {project.people.length > 1 && ' It disappears for everybody on the board.'} You cannot undo this.</p>
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-quiet" onClick={onClose}>Keep it</button>
        <button type="button" className="btn btn-danger" onClick={() => { onClose(); removeProject(project.id) }}>Delete project</button>
      </div>
    </Dialog>
  )
}

function ProjectCard({ project, tasks, onRename, onDelete }) {
  const done = tasks.filter(t => t.column === 'Done').length
  const late = tasks.filter(isOverdue).length

  return (
    <li className="relative overflow-hidden rounded-xl border border-gray-700 bg-gray-800 transition hover:border-gray-500">
      <div className={`h-2 ${project.color}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="pt-2 text-lg font-semibold wrap-anywhere">
            {/* The link covers the whole card, and the two buttons sit above it */}
            <Link to={`/project/${project.id}`} className="after:absolute after:inset-0 hover:text-blue-300">{project.name}</Link>
          </h2>
          {project.mine && (
            <div className="relative -mr-2 flex">
              <button type="button" className="btn-icon" aria-label={`Rename ${project.name}`} onClick={onRename}><PencilSimple size={18} /></button>
              <button type="button" className="btn-icon" aria-label={`Delete ${project.name}`} onClick={onDelete}><Trash size={18} /></button>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-gray-300">
          {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} done`}
          {late > 0 && <span className="text-red-300">, {late} overdue</span>}
        </p>
        {project.people.length > 1 && (
          <p className="mt-1 text-sm text-gray-300">{project.mine ? `Shared with ${project.people.slice(1).map(p => p.name).join(', ')}` : `Shared by ${project.people[0].name}`}</p>
        )}
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-700">
          <div className="h-full rounded-full bg-gray-300" style={{ width: `${tasks.length ? done / tasks.length * 100 : 0}%` }} />
        </div>
      </div>
    </li>
  )
}

export default function Dashboard() {
  const { projects, tasks, loading, failed } = useBoards()
  const [dialog, setDialog] = useState(null) // { kind, project }
  const close = () => setDialog(null)

  useEffect(() => { document.title = 'My projects | TaskFlow' }, [])

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">My projects</h1>
          <button type="button" className="btn btn-main" onClick={() => setDialog({ kind: 'edit' })}><Plus size={18} weight="bold" /> New project</button>
        </div>

        {loading && <p role="status" className="text-gray-300">Loading your projects</p>}
        {failed && <p role="alert" className="rounded-xl border border-red-400 bg-gray-800 p-5">Your projects could not be loaded. Reload the page, or sign out and in again.</p>}
        {!loading && !failed && projects.length === 0 && (
          <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-gray-600 px-6 py-16 text-center">
            <Kanban size={48} weight="duotone" className="text-blue-300" />
            <h2 className="text-xl font-semibold">Start your first project</h2>
            <p className="text-gray-300">Each project gets its own board for tasks.</p>
          </div>
        )}
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} tasks={tasks[p.id]}
              onRename={() => setDialog({ kind: 'edit', project: p })} onDelete={() => setDialog({ kind: 'delete', project: p })} />
          ))}
        </ul>
      </main>
      {dialog?.kind === 'edit' && <ProjectDialog project={dialog.project} onClose={close} />}
      {dialog?.kind === 'delete' && <DeleteDialog project={dialog.project} count={tasks[dialog.project.id].length} onClose={close} />}
    </>
  )
}
