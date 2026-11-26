import { estadoInicial, tareasReducer } from './tareasReducer.js'
import { ESTADOS } from '../constantes.js'

/* Este archivo prueba las operaciones principales sobre la lista de tareas.
   Cada prueba empieza con el estado inicial y verifica el resultado esperado
   después de agregar, eliminar, editar o enviar una acción desconocida. */
describe('tareasReducer', () => {
  test('agrega una tarea sin mutar el estado anterior', () => {
    const nuevaTarea = {
      id: 'nueva',
      nombre: 'Leer',
      descripcion: '',
      fecha: '',
      estado: ESTADOS.POR_HACER,
    }

    const resultado = tareasReducer(estadoInicial, {
      type: 'AGREGAR',
      payload: nuevaTarea,
    })

    expect(resultado).toHaveLength(estadoInicial.length + 1)
    expect(resultado.at(-1)).toEqual(nuevaTarea)
    expect(estadoInicial).not.toContain(nuevaTarea)
  })

  test('elimina la tarea con el id indicado', () => {
    const resultado = tareasReducer(estadoInicial, {
      type: 'ELIMINAR',
      payload: estadoInicial[0].id,
    })

    expect(resultado).toHaveLength(estadoInicial.length - 1)
    expect(resultado.some((tarea) => tarea.id === estadoInicial[0].id)).toBe(false)
  })

  test('edita una tarea y conserva las demás', () => {
    const tareaActualizada = {
      ...estadoInicial[0],
      nombre: 'Nombre actualizado',
      estado: ESTADOS.COMPLETADA,
    }

    const resultado = tareasReducer(estadoInicial, {
      type: 'EDITAR',
      payload: tareaActualizada,
    })

    expect(resultado[0]).toEqual(tareaActualizada)
    expect(resultado.slice(1)).toEqual(estadoInicial.slice(1))
  })

  test('ignora acciones desconocidas', () => {
    expect(tareasReducer(estadoInicial, { type: 'DESCONOCIDA' })).toBe(estadoInicial)
  })
})
