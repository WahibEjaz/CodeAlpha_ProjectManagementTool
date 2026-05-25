import { useState, useEffect } from 'react'
import { ref, onValue, push, remove, update } from 'firebase/database'
import { signOut } from 'firebase/auth'
import { useAuthState } from 'react-firebase-hooks/auth'
import { auth, db } from '../firebase'
import ProjectBoard from '../components/ProjectBoard'

export default function Dashboard() {
  const [user] = useAuthState(auth)
  const [projects, setProjects] = useState([])
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)

  useEffect(() => {
    const projectsRef = ref(db, `projects/${user.uid}`)
    onValue(projectsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setProjects(list)
      } else {
        setProjects([])
      }
    })
  }, [user])

  const createProject = async () => {
    if (!newProjectName.trim()) return
    const projectsRef = ref(db, `projects/${user.uid}`)
    await push(projectsRef, {
      name: newProjectName,
      createdAt: Date.now(),
      color: ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-red-500', 'bg-yellow-500'][Math.floor(Math.random() * 5)]
    })
    setNewProjectName('')
    setShowNewProject(false)
  }

  const deleteProject = async (projectId) => {
    await remove(ref(db, `projects/${user.uid}/${projectId}`))
    if (selectedProject?.id === projectId) setSelectedProject(null)
  }

  if (selectedProject) {
    return <ProjectBoard project={selectedProject} user={user} onBack={() => setSelectedProject(null)} />
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">T</div>
          <span className="text-xl font-bold">TaskFlow</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">👋 {user.displayName || user.email}</span>
          <button onClick={() => signOut(auth)}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm transition">
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Projects</h1>
            <p className="text-gray-400 mt-1">Manage and track your work</p>
          </div>
          <button onClick={() => setShowNewProject(true)}
            className="bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg font-semibold transition flex items-center gap-2">
            + New Project
          </button>
        </div>

        {showNewProject && (
          <div className="bg-gray-800 p-6 rounded-xl mb-8 border border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Create New Project</h2>
            <div className="flex gap-3">
              <input value={newProjectName} onChange={e => setNewProjectName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createProject()}
                className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Project name..." autoFocus />
              <button onClick={createProject}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition">
                Create
              </button>
              <button onClick={() => setShowNewProject(false)}
                className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition">
                Cancel
              </button>
            </div>
          </div>
        )}

        {projects.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-xl font-semibold text-gray-300 mb-2">No projects yet</h2>
            <p className="text-gray-500">Create your first project to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(project => (
              <div key={project.id}
                className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-gray-500 transition cursor-pointer group">
                <div className={`h-2 ${project.color}`} />
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 onClick={() => setSelectedProject(project)}
                      className="text-lg font-semibold group-hover:text-blue-400 transition">
                      {project.name}
                    </h3>
                    <button onClick={() => deleteProject(project.id)}
                      className="text-gray-600 hover:text-red-400 transition text-lg">×</button>
                  </div>
                  <p className="text-gray-500 text-sm mb-4">
                    {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                  <button onClick={() => setSelectedProject(project)}
                    className="w-full bg-gray-700 hover:bg-gray-600 py-2 rounded-lg text-sm transition">
                    Open Board →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}