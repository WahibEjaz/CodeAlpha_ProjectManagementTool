import { useEffect, useState } from 'react'
import { closestCorners, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CaretLeft, Plus, UsersThree } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router-dom'
import { COLUMNS } from '../lib/board'
import { useBoards } from '../store/session'
import Header from './Header'
import TaskCard, { Card } from './TaskCard'
import TaskDialog from './TaskDialog'
import TeamDialog from './TeamDialog'

function Column({ name, tasks, people, onAdd, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: name })
  return (
    <section aria-label={name} ref={setNodeRef} className={`rounded-xl border bg-gray-800 p-3 ${isOver ? 'border-blue-400' : 'border-gray-700'}`}>
      <div className="mb-2 flex items-center justify-between pl-1">
        <h2 className="font-semibold">{name} <span className="ml-1 font-normal text-gray-300">{tasks.length}</span></h2>
        <button type="button" className="btn-icon" aria-label={`Add a task to ${name}`} onClick={onAdd}><Plus size={20} weight="bold" /></button>
      </div>
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-3">
          {tasks.map(t => <TaskCard key={t.id} task={t} people={people} onOpen={() => onOpen(t.id)} />)}
        </ul>
      </SortableContext>
      {tasks.length === 0 && <p className="rounded-lg border border-dashed border-gray-600 px-3 py-8 text-center text-sm text-gray-300">No tasks here</p>}
    </section>
  )
}

// A number between the two neighbours, so only the moved task has to be saved
function between(before, after) {
  const rank = task => task.order ?? task.createdAt
  if (before && after) return (rank(before) + rank(after)) / 2
  if (before) return rank(before) + 1000
  if (after) return rank(after) - 1000
  return Date.now()
}

export default function ProjectBoard() {
  const { id } = useParams()
  const { projects, tasks: allTasks, loading, updateTask } = useBoards()
  const [dialog, setDialog] = useState(null) // { taskId }, { column } or { team }
  const [drag, setDrag] = useState(null)     // { taskId, columns } while a card is moving

  const project = projects.find(p => p.id === id)
  const tasks = allTasks[id] ?? []
  const byId = taskId => tasks.find(t => t.id === taskId)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => { if (project) document.title = `${project.name} | TaskFlow` }, [project])

  // Which task ids are in each column. While dragging, the order on screen.
  const saved = Object.fromEntries(COLUMNS.map(c => [c, tasks.filter(t => t.column === c).map(t => t.id)]))
  const columns = drag?.columns ?? saved
  const columnOf = itemId => COLUMNS.find(c => c === itemId || columns[c].includes(itemId))

  const onDragOver = ({ active, over }) => {
    const from = columnOf(active.id)
    const to = over && columnOf(over.id)
    if (!to || from === to) return
    const target = columns[to]
    const index = target.includes(over.id) ? target.indexOf(over.id) : target.length
    setDrag(d => ({ ...d, columns: {
      ...columns,
      [from]: columns[from].filter(taskId => taskId !== active.id),
      [to]: [...target.slice(0, index), active.id, ...target.slice(index)],
    } }))
  }

  const onDragEnd = ({ active, over }) => {
    const column = columnOf(active.id)
    let list = columns[column]
    if (over && list.includes(over.id)) list = arrayMove(list, list.indexOf(active.id), list.indexOf(over.id))
    if (over && list.join() !== saved[column].join()) {
      const index = list.indexOf(active.id)
      updateTask(id, active.id, { column, order: between(byId(list[index - 1]), byId(list[index + 1])) })
    }
    setDrag(null)
  }

  // What a screen reader says while a card moves
  const name = item => byId(item.id)?.title
  const announcements = {
    onDragStart: ({ active }) => `Picked up ${name(active)}.`,
    onDragOver: ({ active, over }) => over ? `${name(active)} is over ${columnOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) => over ? `${name(active)} is now in ${columnOf(over.id)}.` : `${name(active)} was put back.`,
    onDragCancel: ({ active }) => `${name(active)} was put back.`,
  }
  const instructions = { draggable: 'Press space to pick up the task. Move it with the arrow keys. Press space again to drop it, or escape to cancel.' }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Link to="/" className="inline-flex min-h-11 items-center gap-1 pr-2 text-gray-300 hover:text-white"><CaretLeft size={18} /> My projects</Link>
        {loading && <p role="status" className="mt-4 text-gray-300">Loading the board</p>}
        {!loading && !project && <h1 className="mt-4 text-2xl font-bold">This project does not exist any more</h1>}
        {project && (
          <>
            <div className="mt-1 mb-6 flex flex-wrap items-center justify-between gap-3">
              <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight wrap-anywhere">
                <span className={`size-4 shrink-0 rounded-full ${project.color}`} />{project.name}
              </h1>
              <button type="button" className="btn btn-quiet" onClick={() => setDialog({ team: true })}>
                <UsersThree size={20} /> {project.people.length > 1 ? `Team of ${project.people.length}` : 'Invite your team'}
              </button>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCorners} accessibility={{ announcements, screenReaderInstructions: instructions }}
              onDragStart={({ active }) => setDrag({ taskId: active.id, columns: saved })} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => setDrag(null)}>
              <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-3">
                {COLUMNS.map(c => (
                  <Column key={c} name={c} tasks={columns[c].map(byId).filter(Boolean)} people={project.people} onAdd={() => setDialog({ column: c })} onOpen={taskId => setDialog({ taskId })} />
                ))}
              </div>
              <DragOverlay>
                {drag && byId(drag.taskId) && <Card task={byId(drag.taskId)} people={project.people} lifted handle={<span className="w-7 shrink-0" />} />}
              </DragOverlay>
            </DndContext>
          </>
        )}
      </main>
      {dialog?.team && project && <TeamDialog project={project} onClose={() => setDialog(null)} />}
      {dialog && project && (dialog.column || byId(dialog.taskId)) && (
        <TaskDialog key={dialog.taskId ?? 'new'} projectId={id} people={project.people} task={dialog.taskId && byId(dialog.taskId)} column={dialog.column} onClose={() => setDialog(null)} />
      )}
    </>
  )
}
