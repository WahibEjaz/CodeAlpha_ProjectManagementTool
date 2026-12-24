import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth'
import { getDatabase, onValue, push, ref, update } from 'firebase/database'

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
const db = getDatabase(app)

/* ---- Account ---- */

let announce = () => {}

const toAccount = user => user && {
  user: { id: user.uid, name: user.displayName || user.email },
  store: createStore(user.uid),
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

function createStore(uid) {
  const projects = `projects/${uid}`
  const tasks = `tasks/${uid}`

  return {
    watch(onData, onError) {
      const data = {}
      const listen = (name, path) => onValue(ref(db, path), snapshot => {
        data[name] = snapshot.val() ?? {}
        if (data.projects && data.tasks) onData(data)
      }, onError)
      const stops = [listen('projects', projects), listen('tasks', tasks)]
      return () => stops.forEach(stop => stop())
    },
    addProject: async project => (await push(ref(db, projects), project)).key,
    renameProject: (id, name) => update(ref(db, `${projects}/${id}`), { name }),
    removeProject: id => update(ref(db), { [`${projects}/${id}`]: null, [`${tasks}/${id}`]: null }),
    addTask: (projectId, task) => push(ref(db, `${tasks}/${projectId}`), task),
    updateTask: (projectId, id, changes) => update(ref(db, `${tasks}/${projectId}/${id}`), changes),
    removeTask: (projectId, id) => update(ref(db, `${tasks}/${projectId}`), { [id]: null }),
  }
}
