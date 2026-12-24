import { createContext, useContext } from 'react'

// Who is using the app, and where their data is saved
export const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)

// The projects and tasks, and the actions that change them
export const BoardsContext = createContext(null)
export const useBoards = () => useContext(BoardsContext)
