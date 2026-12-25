import { useState } from 'react'
import { Check, Copy, UserMinus } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { useBoards, useSession } from '../store/session'
import Dialog from './Dialog'

function Invitation({ project }) {
  const { newInvite } = useBoards()
  const [copied, setCopied] = useState(false)

  if (!project.invite) return <button type="button" className="btn btn-main w-full" onClick={() => newInvite(project.id)}>Make an invitation link</button>

  const link = `${location.origin}/join/${project.ownerId}/${project.id}/${project.invite}`
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true) } catch { /* the link can be selected by hand */ } }

  return (
    <>
      <label className="block">
        <span className="label">Send this link to your team</span>
        <span className="flex gap-2">
          <input className="input" readOnly value={link} onFocus={event => event.target.select()} />
          <button type="button" className="btn btn-main" onClick={copy}>{copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied' : 'Copy'}</button>
        </span>
      </label>
      {project.mine && (
        <p className="mt-2 text-sm text-gray-300">
          Whoever has it can join. <button type="button" className="py-1 text-blue-300 underline" onClick={() => { setCopied(false); newInvite(project.id) }}>Make a new link</button> to stop the old one.
        </p>
      )}
    </>
  )
}

// Who is on the board, and how others join
export default function TeamDialog({ project, onClose }) {
  const { user } = useSession()
  const { canInvite, removeMember, leaveProject } = useBoards()
  const navigate = useNavigate()

  return (
    <Dialog title="Team" onClose={onClose}>
      <ul className="mb-5 divide-y divide-gray-700">
        {project.people.map((person, i) => (
          <li key={person.id} className="flex min-h-12 items-center justify-between gap-3 py-1">
            <span className="wrap-anywhere">{person.name}{person.id === user.id && ' (you)'}{i === 0 && <span className="block text-sm text-gray-300">Made this board</span>}</span>
            {project.mine && i > 0 && <button type="button" className="btn-icon" aria-label={`Remove ${person.name}`} onClick={() => removeMember(project.id, person.id)}><UserMinus size={20} /></button>}
          </li>
        ))}
      </ul>
      {canInvite && (project.mine || project.invite) && <Invitation project={project} />}
      {!canInvite && <p className="text-sm text-gray-300">With your own account there is a link here that lets your team join the board.</p>}
      {!project.mine && <button type="button" className="btn btn-quiet mt-4 w-full" onClick={() => { onClose(); navigate('/'); leaveProject(project.id) }}>Leave this board</button>}
    </Dialog>
  )
}
