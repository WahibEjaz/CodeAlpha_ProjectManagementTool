import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarBlank, ChatCircle, DotsSixVertical, User } from '@phosphor-icons/react'
import { PRIORITIES } from '../lib/board'
import { dueText, isOverdue } from '../lib/dates'

// What a card looks like. The copy that follows the pointer uses this too.
export function Card({ task, people, onOpen, handle, lifted = false }) {
  const person = people.length > 1 && people.find(p => p.id === task.person)
  const priority = PRIORITIES[task.priority] ?? PRIORITIES.medium
  return (
    <div className={`flex gap-1 rounded-lg border bg-gray-700 p-3 pl-1 ${lifted ? 'border-blue-400 shadow-2xl' : 'border-gray-600 hover:border-gray-400'}`}>
      {handle}
      <div className="min-w-0 flex-1">
        <button type="button" onClick={onOpen} className="block w-full py-1 text-left font-medium wrap-anywhere hover:text-blue-200">{task.title}</button>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-200">
          <span className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${priority.dot}`} />{priority.label}</span>
          {task.dueDate && <span className={`flex items-center gap-1.5 ${isOverdue(task) ? 'text-red-200' : ''}`}><CalendarBlank size={16} aria-label="Due" />{dueText(task)}</span>}
          {person && <span className="flex min-w-0 items-center gap-1.5"><User size={16} className="shrink-0" aria-label="For" /><span className="truncate">{person.name}</span></span>}
          {task.comments.length > 0 && <span className="flex items-center gap-1.5"><ChatCircle size={16} aria-label="Comments" />{task.comments.length}</span>}
        </div>
      </div>
    </div>
  )
}

export default function TaskCard({ task, people, onOpen }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  return (
    <li ref={setNodeRef} onMouseDown={listeners.onMouseDown} onTouchStart={listeners.onTouchStart}
      style={{ transform: CSS.Translate.toString(transform), transition }} className={isDragging ? 'opacity-40' : 'select-none'}>
      <Card task={task} people={people} onOpen={onOpen} handle={
        <button type="button" ref={setActivatorNodeRef} {...attributes} onKeyDown={listeners.onKeyDown} aria-label={`Move ${task.title}`}
          className="flex w-7 shrink-0 cursor-grab items-center justify-center rounded text-gray-300 hover:text-white">
          <DotsSixVertical size={20} weight="bold" />
        </button>
      } />
    </li>
  )
}
