import { createContext } from 'react'

/* Este archivo crea un espacio compartido para guardar las tareas y las acciones
   disponibles para modificarlas. Los componentes que estén dentro del proveedor
   podrán consultar este espacio sin tener que enviar los datos entre cada uno. */
export const TareasContext = createContext(null)
