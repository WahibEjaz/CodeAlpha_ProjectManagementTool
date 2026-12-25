import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth'
import { connectDatabaseEmulator, forceWebSockets, getDatabase, onValue, push, ref, update } from 'firebase/database'

// These values are public by design. The rules in database.rules.json protect the data.
const app = initializeApp({
  apiKey: 'AIzaSyCjsXRdp0PQ-CbwcXna9OaHeKJXfI6kKsQ',
  authDomain: 'codealpha-taskmanager.firebaseapp.com',
  projectId: 'codealpha-taskmanager',
  storageBucket: 'codealpha-taskmanager.firebasestorage.app',
  messagingSenderId: '189100281013',
  appId: '1:189100281013:web:40d7ea8a414e7cb69c82fc',
  databaseURL: 'https://codealpha-taskmanager-default-rtdb.firebaseio.com',
})

const auth = getAuth(app)
// WebSockets only. The other way in loads scripts from outside, and the Content-Security-Policy refuses those.
forceWebSockets()
const db = getDatabase(app)

// For tests on your own computer: VITE_EMULATOR=1 npm run dev
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
}

/* ---- Account ---- */

let announce = () => {}

const toAccount = user => {
  if (!user) return null
  const me = { id: user.uid, name: user.displayName || user.email.split('@')[0] }
  return { user: me, store: createStore(me) }
}

export function watchAccount(onChange) {
  announce = onChange
  return onAuthStateChanged(auth, user => onChange(toAccount(user)))
}

export const signIn = ({ email, password }) => signInWithEmailAndPassword(auth, email, password)

export async function signUp({ name, email, password }) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(user, { displayName: name })
  announce(toAccount(user)) // the account was announced before it had a name
}

export const sendReset = email => sendPasswordResetEmail(auth, email)
export const leave = () => signOut(auth)

/* ---- Data. It has the same actions as demo.js. ---- */

// A board lives with the person who made it. Members read and change it there,
// and keep a list of the boards they joined under shared/<their id>.
function createStore(me) {
  const joined = {} // board id: id of the owner
  const ownerOf = id => joined[id] ?? me.id
  const board = id => `projects/${ownerOf(id)}/${id}`
  const tasks = id => `tasks/${ownerOf(id)}/${id}`
  const newCode = () => crypto.randomUUID().replaceAll('-', '')

  return {
    canInvite: true,

    watch(onData, onError) {
      const own = {}      // my boards and their tasks
      const boards = {}   // one entry for each board I joined: { project, tasks }
      const stops = {}
      let ready = false

      const tell = () => {
        if (!ready || !own.projects || !own.tasks) return
        if (!Object.values(boards).every(found => found.project && found.tasks)) return
        const data = { projects: { ...own.projects }, tasks: { ...own.tasks } }
        for (const [id, found] of Object.entries(boards)) {
          data.projects[id] = { ...found.project, ownerId: joined[id] }
          data.tasks[id] = found.tasks
        }
        onData(data)
      }

      const forget = id => {
        stops[id]?.()
        delete stops[id]
        delete boards[id]
        delete joined[id]
      }

      const follow = (id, owner) => {
        joined[id] = owner
        boards[id] = {}
        // The board was deleted, or its owner removed me
        const lost = () => { if (boards[id]) { forget(id); update(ref(db, `shared/${me.id}`), { [id]: null }); tell() } }
        const one = onValue(ref(db, `projects/${owner}/${id}`), found => { if (boards[id]) { boards[id].project = found.val(); tell() } }, lost)
        const two = onValue(ref(db, `tasks/${owner}/${id}`), found => { if (boards[id]) { boards[id].tasks = found.val() ?? {}; tell() } }, lost)
        stops[id] = () => { one(); two() }
      }

      const all = [
        onValue(ref(db, `projects/${me.id}`), found => { own.projects = found.val() ?? {}; tell() }, onError),
        onValue(ref(db, `tasks/${me.id}`), found => { own.tasks = found.val() ?? {}; tell() }, onError),
        onValue(ref(db, `shared/${me.id}`), found => {
          const list = found.val() ?? {}
          for (const id of Object.keys(boards)) if (!list[id]) forget(id)
          for (const [id, owner] of Object.entries(list)) if (!boards[id]) follow(id, owner)
          ready = true
          tell()
        }, onError),
      ]
      return () => { all.forEach(stop => stop()); Object.keys(stops).forEach(forget) }
    },

    addProject: async project => (await push(ref(db, `projects/${me.id}`), { ...project, ownerName: me.name })).key,
    renameProject: (id, name) => update(ref(db, board(id)), { name }),
    removeProject: id => update(ref(db), { [board(id)]: null, [tasks(id)]: null }),

    // Whoever has the link can join until there is a new one
    newInvite: id => update(ref(db, board(id)), { invite: newCode(), ownerName: me.name }),
    join: async (owner, id, code) => {
      await update(ref(db, `projects/${owner}/${id}/members/${me.id}`), { name: me.name, code })
      await update(ref(db, `shared/${me.id}`), { [id]: owner })
    },
    // The old link stops too, or that person could join again
    removeMember: (id, person) => update(ref(db, board(id)), { [`members/${person}`]: null, invite: newCode() }),
    leaveProject: async id => {
      const place = `${board(id)}/members`
      await update(ref(db, `shared/${me.id}`), { [id]: null })
      await update(ref(db, place), { [me.id]: null })
    },

    addTask: (projectId, task) => push(ref(db, tasks(projectId)), task),
    updateTask: (projectId, id, changes) => update(ref(db, `${tasks(projectId)}/${id}`), changes),
    addComment: (projectId, id, comment) => push(ref(db, `${tasks(projectId)}/${id}/comments`), comment),
    removeTask: (projectId, id) => update(ref(db, tasks(projectId)), { [id]: null }),
  }
}
