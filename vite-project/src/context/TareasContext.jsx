import { useReducer } from 'react'
import { TareasContext } from './TareasContextBase.js'
import { estadoInicial, tareasReducer } from './tareasReducer.js'

export function TareasProvider({ children }) {
  const [tareas, dispatch] = useReducer(tareasReducer, estadoInicial)

  return (
    <TareasContext.Provider value={{ tareas, dispatch }}>
      {children}
    </TareasContext.Provider>
  )
}
