import { useContext } from 'react'
import { TareasContext } from './TareasContextBase.js'

/* Este componente personalizado permite que otras partes de la aplicación
   accedan fácilmente a las tareas y a dispatch.
   Si se usa fuera del TareasProvider, muestra un aviso porque no tendría
   acceso a la información compartida. */
export function useTareas() {
  const context = useContext(TareasContext)
  if (!context) {
    throw new Error('useTareas debe usarse dentro de TareasProvider')
  }
  return context
}
