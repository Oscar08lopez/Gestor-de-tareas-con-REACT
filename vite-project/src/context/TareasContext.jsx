import { useReducer } from 'react'
import { TareasContext } from './TareasContextBase.js'
import { estadoInicial, tareasReducer } from './tareasReducer.js'

/* Este componente prepara la información compartida de toda la aplicación.
   Guarda la lista de tareas y permite enviarle instrucciones para agregar,
   editar o eliminar una tarea. Todo lo que esté dentro de children podrá verla. */
export function TareasProvider({ children }) {
  const [tareas, dispatch] = useReducer(tareasReducer, estadoInicial)

  return (
    <TareasContext.Provider value={{ tareas, dispatch }}>
      {children}
    </TareasContext.Provider>
  )
}
