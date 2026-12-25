// The demo keeps everything in this browser. It has the same actions as firebase.js.
import { dayFromNow } from '../lib/dates'

const KEY = 'taskflow-demo-2'

export const DEMO_USER = { id: 'demo', name: 'Guest' }

function sample() {
  const start = Date.now() - 5 * 86400000
  let count = 0
  const task = (title, column, priority, days, person = '', comments = []) => ({
    title, column, priority, person,
    dueDate: days === null ? '' : dayFromNow(days),
    comments: Object.fromEntries(comments.map((text, i) => [i, { text, author: DEMO_USER.name, createdAt: start }])),
    createdAt: start + ++count * 60000,
  })
  return {
    projects: {
      shop: { name: 'Online shop launch', color: 'bg-blue-500', createdAt: start, ownerName: DEMO_USER.name, members: { sana: { name: 'Sana' }, bilal: { name: 'Bilal' } } },
      thesis: { name: 'Final year project', color: 'bg-purple-500', createdAt: start + 1 },
      home: { name: 'Moving house', color: 'bg-green-500', createdAt: start + 2 },
    },
    tasks: {
      shop: {
        a1: task('Take photos of the first 20 products', 'Done', 'high', -3, 'sana'),
        a2: task('Write the returns policy', 'Done', 'medium', -1, 'demo'),
        a3: task('Set up card payments', 'In Progress', 'high', 1, 'demo', ['Waiting for the bank to approve the account.']),
        a4: task('Fix the cart on small phones', 'In Progress', 'medium', 0, 'bilal'),
        a5: task('Test an order from start to finish', 'To Do', 'high', 2, 'bilal'),
        a6: task('Send the opening email', 'To Do', 'medium', 5, 'sana', ['Draft is ready.', 'Add the discount code before sending.']),
        a7: task('Order packing tape', 'To Do', 'low', -1),
      },
      thesis: {
        b1: task('Choose a topic', 'Done', 'high', -20),
        b2: task('Interview five students', 'In Progress', 'medium', 4),
        b3: task('Build the login page', 'To Do', 'medium', 9),
        b4: task('Write chapter one', 'To Do', 'high', 14),
      },
      home: {
        c1: task('Book a van', 'To Do', 'high', 6),
        c2: task('Change the address at the bank', 'To Do', 'low', null),
      },
    },
  }
}

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? sample() } catch { return sample() }
}

let data = load()
const listeners = new Set()
const newId = () => crypto.randomUUID()

function change(edit) {
  const next = structuredClone(data)
  const result = edit(next)
  data = next
  try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage is full or off, so it lasts until reload */ }
  listeners.forEach(tell => tell(data))
  return result
}

export const demoStore = {
  canInvite: false, // nobody else can open a browser's own data

  watch(onData) {
    listeners.add(onData)
    onData(data)
    return () => listeners.delete(onData)
  },
  addProject: project => change(d => { const id = newId(); d.projects[id] = project; return id }),
  renameProject: (id, name) => change(d => { d.projects[id].name = name }),
  removeProject: id => change(d => { delete d.projects[id]; delete d.tasks[id] }),
  addTask: (projectId, task) => change(d => { (d.tasks[projectId] ??= {})[newId()] = task }),
  updateTask: (projectId, id, changes) => change(d => { Object.assign(d.tasks[projectId][id], changes) }),
  addComment: (projectId, id, comment) => change(d => { (d.tasks[projectId][id].comments ??= {})[Date.now()] = comment }),
  removeMember: (id, person) => change(d => { delete d.projects[id].members[person] }),
  removeTask: (projectId, id) => change(d => { delete d.tasks[projectId][id] }),
  reset: () => change(d => { Object.assign(d, sample()) }),
}
