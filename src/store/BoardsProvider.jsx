import { useEffect, useState } from 'react'
import { BoardsContext } from './session'

// The database keeps things as { id: value }. The pages want sorted lists.
const toList = (group, rank) => Object.entries(group ?? {}).map(([id, value]) => ({ ...value, id })).sort((a, b) => rank(a) - rank(b))

function toLists(data, me) {
  const projects = toList(data.projects, p => p.createdAt).map(({ ownerId = me.id, ownerName, members, ...p }) => ({
    ...p,
    ownerId,
    mine: ownerId === me.id,
    // Everybody on the board. The first one made it.
    people: [{ id: ownerId, name: ownerName ?? me.name }, ...toList(members, () => 0).map(({ id, name }) => ({ id, name }))],
  }))
  const tasks = Object.fromEntries(projects.map(p => [
    p.id,
    toList(data.tasks?.[p.id], t => t.order ?? t.createdAt).map(t => ({ ...t, comments: toList(t.comments, c => c.createdAt) })),
  ]))
  return { projects, tasks }
}

export default function BoardsProvider({ user, store, children }) {
  const [lists, setLists] = useState(null)
  const [failed, setFailed] = useState(false)  // could not load
  const [notSaved, setNotSaved] = useState(false)

  useEffect(() => store.watch(data => { setFailed(false); setLists(toLists(data, user)) }, () => setFailed(true)), [store, user])

  // Every action reports a problem in the same place
  const safe = action => (...input) => {
    setNotSaved(false)
    return Promise.resolve(action(...input)).catch(() => setNotSaved(true))
  }

  const boards = {
    projects: lists?.projects ?? [],
    tasks: lists?.tasks ?? {},
    loading: !lists && !failed,
    failed,
    addProject: safe(store.addProject),
    renameProject: safe(store.renameProject),
    removeProject: safe(store.removeProject),
    addTask: safe(store.addTask),
    updateTask: safe(store.updateTask),
    addComment: safe(store.addComment),
    removeTask: safe(store.removeTask),
    canInvite: store.canInvite,
    newInvite: safe(store.newInvite),
    removeMember: safe(store.removeMember),
    leaveProject: safe(store.leaveProject),
    join: store.join, // the invitation page shows its own message
  }

  return (
    <BoardsContext value={boards}>
      {children}
      {notSaved && (
        <div role="alert" className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-md items-center justify-between gap-4 rounded-xl border border-red-400 bg-gray-800 p-4 shadow-xl">
          That change was not saved. Check your connection and try again.
          <button type="button" className="btn btn-quiet" onClick={() => setNotSaved(false)}>Close</button>
        </div>
      )}
    </BoardsContext>
  )
}
