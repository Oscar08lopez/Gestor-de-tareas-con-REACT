import { ESTADOS } from '../constantes.js'

function fechaEnDias(dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export const estadoInicial = [
  {
    id: 'tarea-1',
    nombre: 'Terminar propuesta de diseño',
    descripcion: 'Revisar los últimos comentarios del equipo.',
    fecha: fechaEnDias(0),
    estado: ESTADOS.EN_PROGRESO,
  },
  {
    id: 'tarea-2',
    nombre: 'Enviar actualización semanal',
    descripcion: 'Compartir avances y próximos pasos.',
    fecha: fechaEnDias(1),
    estado: ESTADOS.POR_HACER,
  },
  {
    id: 'tarea-3',
    nombre: 'Organizar archivos del proyecto',
    descripcion: '',
    fecha: fechaEnDias(3),
    estado: ESTADOS.COMPLETADA,
  },
]

export function tareasReducer(state, action) {
  switch (action.type) {
    case 'AGREGAR':
      return [...state, action.payload]
    case 'ELIMINAR':
      return state.filter((tarea) => tarea.id !== action.payload)
    case 'EDITAR':
      return state.map((tarea) => (
        tarea.id === action.payload.id ? action.payload : tarea
      ))
    default:
      return state
  }
}
