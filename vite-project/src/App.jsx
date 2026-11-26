import { useMemo, useState } from 'react'
import { Button, Heading, Input, Text } from '@chakra-ui/react'
import { Link, NavLink, Route, Routes, Navigate } from 'react-router-dom'
import { ETIQUETAS_ESTADO, ESTADOS } from './constantes.js'
import { useTareas } from './context/useTareas.js'
import './App.css'

/* Estados disponibles para las tareas. Se obtienen una sola vez para reutilizarlos
   en filtros y para calcular el siguiente estado de una tarjeta. */
const estados = Object.values(ESTADOS)

/* Convierte una fecha de JavaScript al formato YYYY-MM-DD, que coincide con
   el formato usado por el campo de tipo date y por las tareas guardadas. */
function fechaLocal(fecha) {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

/* Formulario reutilizable para crear una tarea o editar la tarea seleccionada.
   Los estados guardan el contenido de los campos y manejarEnvio valida y
   entrega esos datos al componente padre. */
function FormularioTarea({ tareaEditando, onGuardar, onCancelar }) {
  const [nombre, setNombre] = useState(tareaEditando?.nombre ?? '')
  const [descripcion, setDescripcion] = useState(tareaEditando?.descripcion ?? '')
  const [fecha, setFecha] = useState(tareaEditando?.fecha ?? '')

  function manejarEnvio(evento) {
    evento.preventDefault()
    const nombreLimpio = nombre.trim()
    if (!nombreLimpio) return

    onGuardar({
      ...(tareaEditando ?? {}),
      nombre: nombreLimpio,
      descripcion: descripcion.trim(),
      fecha,
    })
    setNombre('')
    setDescripcion('')
    setFecha('')
  }

  return (
    <form className="task-form" onSubmit={manejarEnvio}>
      <Heading as="h2" size="md">
        {tareaEditando ? 'Editar tarea' : 'Nueva tarea'}
      </Heading>
      <label className="field">
        <span>Nombre de la tarea</span>
        <Input
          aria-label="Nombre de la tarea"
          autoComplete="off"
          maxLength={100}
          onChange={(evento) => setNombre(evento.target.value)}
          placeholder="Ej. Preparar presentación"
          required
          value={nombre}
        />
      </label>
      <label className="field">
        <span>Descripción <span className="optional">(opcional)</span></span>
        <textarea
          aria-label="Descripción"
          maxLength={500}
          onChange={(evento) => setDescripcion(evento.target.value)}
          placeholder="Agrega algunos detalles..."
          rows="3"
          value={descripcion}
        />
      </label>
      <label className="field">
        <span>Fecha límite <span className="optional">(opcional)</span></span>
        <Input
          aria-label="Fecha límite"
          onChange={(evento) => setFecha(evento.target.value)}
          type="date"
          value={fecha}
        />
      </label>
      <div className="form-actions">
        <Button colorPalette="teal" type="submit">
          {tareaEditando ? 'Guardar cambios' : 'Crear tarea'}
        </Button>
        {tareaEditando && (
          <Button onClick={onCancelar} type="button" variant="outline">
            Cancelar edición
          </Button>
        )}
      </div>
    </form>
  )
}

/* Presenta una tarea dentro de la lista. También ofrece los controles para
   cambiar su estado, editarla o eliminarla y calcula el siguiente estado. */
function TarjetaTarea({ tarea, onEditar, onEliminar, onCambiarEstado }) {
  const siguienteEstado = estados[(estados.indexOf(tarea.estado) + 1) % estados.length]

  return (
    <article className="task-card">
      <div className="task-copy">
        <Text className="task-title">{tarea.nombre}</Text>
        {tarea.descripcion && <Text className="task-description">{tarea.descripcion}</Text>}
        {tarea.fecha && (
          <Text className="task-date">
            <span aria-hidden="true">◷</span> {new Date(`${tarea.fecha}T00:00:00`).toLocaleDateString('es', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        )}
      </div>
      <div className="task-controls">
        <button
          aria-label={`Cambiar estado de ${tarea.nombre}`}
          className={`status-pill status-${tarea.estado}`}
          onClick={() => onCambiarEstado(tarea.id, siguienteEstado)}
          title={`Cambiar a ${ETIQUETAS_ESTADO[siguienteEstado]}`}
          type="button"
        >
          <span className="status-dot" />
          {ETIQUETAS_ESTADO[tarea.estado]}
        </button>
        <Button aria-label={`Editar ${tarea.nombre}`} onClick={() => onEditar(tarea)} size="sm" variant="ghost">
          Editar
        </Button>
        <Button
          aria-label={`Eliminar ${tarea.nombre}`}
          colorPalette="red"
          onClick={() => onEliminar(tarea.id)}
          size="sm"
          variant="ghost"
        >
          Eliminar
        </Button>
      </div>
    </article>
  )
}

/* Vista principal de tareas. Aquí se coordinan el formulario, los filtros,
   la búsqueda, el ordenamiento y todas las acciones que modifican las tareas. */
function ListaTareas() {
  const { tareas, dispatch } = useTareas()
  const [tareaEditando, setTareaEditando] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState('fecha')

  /* useMemo evita recalcular la lista visible si no cambian las tareas,
     el texto de búsqueda, el filtro o el orden seleccionado. */
  const tareasVisibles = useMemo(() => {
    const consulta = busqueda.trim().toLocaleLowerCase('es')
    return tareas
      .filter((tarea) => filtro === 'todas' || tarea.estado === filtro)
      .filter((tarea) => (
        !consulta
        || tarea.nombre.toLocaleLowerCase('es').includes(consulta)
        || tarea.descripcion.toLocaleLowerCase('es').includes(consulta)
      ))
      .sort((primera, segunda) => {
        if (orden === 'nombre') return primera.nombre.localeCompare(segunda.nombre, 'es')
        return (primera.fecha || '9999-12-31').localeCompare(segunda.fecha || '9999-12-31')
      })
  }, [busqueda, filtro, orden, tareas])

  /* Decide si se debe actualizar una tarea existente o agregar una nueva.
     Las tareas nuevas reciben un identificador único y comienzan pendientes. */
  function guardarTarea(datos) {
    if (tareaEditando) {
      dispatch({ type: 'EDITAR', payload: { ...tareaEditando, ...datos } })
      setTareaEditando(null)
      return
    }

    dispatch({
      type: 'AGREGAR',
      payload: {
        ...datos,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        estado: ESTADOS.POR_HACER,
      },
    })
  }

  const conteoPendientes = tareas.filter((tarea) => tarea.estado !== ESTADOS.COMPLETADA).length

  return (
    <main className="page-content">
      {/* Encabezado con el resumen general: tareas pendientes y cantidad total. */}
      <section className="welcome-row">
        <div>
          <p className="eyebrow">TU ESPACIO DE TRABAJO</p>
          <Heading as="h1" size="2xl">Mis tareas</Heading>
          <Text className="page-subtitle">
            {conteoPendientes === 0
              ? 'Todo al día. ¡Buen trabajo!'
              : `Tienes ${conteoPendientes} ${conteoPendientes === 1 ? 'tarea pendiente' : 'tareas pendientes'}.`}
          </Text>
        </div>
        <div className="task-total" aria-label={`${tareas.length} tareas en total`}>
          <strong>{String(tareas.length).padStart(2, '0')}</strong>
          <span>tareas</span>
        </div>
      </section>

      {/* Área principal dividida en el formulario de creación y la lista filtrable. */}
      <section className="workspace-grid">
        <FormularioTarea
          key={tareaEditando?.id ?? 'nueva'}
          onCancelar={() => setTareaEditando(null)}
          onGuardar={guardarTarea}
          tareaEditando={tareaEditando}
        />

        <section className="list-panel" aria-labelledby="list-heading">
          <div className="list-heading-row">
            <div>
              <Heading as="h2" id="list-heading" size="md">Tu lista</Heading>
              <Text className="list-caption">{tareasVisibles.length} resultados</Text>
            </div>
          </div>
          <div className="filters">
            {/* Controles que actualizan la búsqueda, el filtro por estado y el orden. */}
            <Input
              aria-label="Buscar tareas"
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar tarea..."
              value={busqueda}
            />
            <label className="select-field">
              <span className="visually-hidden">Filtrar por estado</span>
              <select aria-label="Filtrar por estado" onChange={(evento) => setFiltro(evento.target.value)} value={filtro}>
                <option value="todas">Todos los estados</option>
                {estados.map((estado) => (
                  <option key={estado} value={estado}>{ETIQUETAS_ESTADO[estado]}</option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <span className="visually-hidden">Ordenar tareas</span>
              <select aria-label="Ordenar tareas" onChange={(evento) => setOrden(evento.target.value)} value={orden}>
                <option value="fecha">Por fecha</option>
                <option value="nombre">Por nombre</option>
              </select>
            </label>
          </div>
          {/* Muestra las tarjetas resultantes o un mensaje cuando no hay coincidencias. */}
          <div className="task-list" aria-live="polite">
            {tareasVisibles.length > 0 ? tareasVisibles.map((tarea) => (
              <TarjetaTarea
                key={tarea.id}
                onCambiarEstado={(id, estado) => dispatch({
                  type: 'EDITAR',
                  payload: { ...tarea, id, estado },
                })}
                onEditar={setTareaEditando}
                onEliminar={(id) => dispatch({ type: 'ELIMINAR', payload: id })}
                tarea={tarea}
              />
            )) : (
              <div className="empty-state">
                <span aria-hidden="true">✦</span>
                <Text>No hay tareas para mostrar</Text>
                <small>Prueba con otro filtro o crea una tarea nueva.</small>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}

/* Vista de calendario. Construye las celdas del mes actual y coloca dentro
   de cada día las tareas cuya fecha coincide con esa celda. */
function Calendario() {
  const { tareas } = useTareas()
  const [mesActual, setMesActual] = useState(() => {
    const hoy = new Date()
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  })
  const anio = mesActual.getFullYear()
  const mes = mesActual.getMonth()
  const diasEnMes = new Date(anio, mes + 1, 0).getDate()
  const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7
  /* Las celdas vacías completan la cuadrícula hasta que aparece el primer día
     del mes y luego se generan todos los días reales del mes. */
  const celdas = [...Array(primerDia).fill(null), ...Array.from({ length: diasEnMes }, (_, indice) => indice + 1)]

  return (
    <main className="page-content calendar-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">PLANIFICA TU SEMANA</p>
          <Heading as="h1" size="2xl">Calendario</Heading>
          <Text className="page-subtitle">Tus fechas importantes, de un vistazo.</Text>
        </div>
        <Link className="text-link" to="/">← Volver a mis tareas</Link>
      </section>
      <section className="calendar-panel" aria-label="Calendario de tareas">
        <div className="calendar-toolbar">
          <Heading as="h2" size="lg">
            {mesActual.toLocaleDateString('es', { month: 'long', year: 'numeric' })}
          </Heading>
          <div className="month-controls">
            <Button
              aria-label="Mes anterior"
              onClick={() => setMesActual(new Date(anio, mes - 1, 1))}
              variant="outline"
            >
              ←
            </Button>
            <Button onClick={() => setMesActual(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} variant="outline">
              Hoy
            </Button>
            <Button
              aria-label="Mes siguiente"
              onClick={() => setMesActual(new Date(anio, mes + 1, 1))}
              variant="outline"
            >
              →
            </Button>
          </div>
        </div>
        <div className="calendar-grid" role="grid">
          {/* Encabezados de los días de la semana. */}
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((dia) => (
            <div className="calendar-weekday" key={dia} role="columnheader">{dia}</div>
          ))}
          {/* Por cada celda se busca la fecha correspondiente y las tareas asignadas. */}
          {celdas.map((dia, indice) => {
            const fecha = dia ? fechaLocal(new Date(anio, mes, dia)) : null
            const tareasDelDia = tareas.filter((tarea) => tarea.fecha === fecha)
            const esHoy = fecha === fechaLocal(new Date())
            return (
              <div
                aria-label={fecha ? `${dia} de ${mesActual.toLocaleDateString('es', { month: 'long' })}` : undefined}
                className={`calendar-day${dia ? '' : ' calendar-day-empty'}${esHoy ? ' calendar-today' : ''}`}
                key={fecha ?? `vacio-${indice}`}
                role="gridcell"
              >
                {dia && <span className="day-number">{dia}</span>}
                {tareasDelDia.map((tarea) => (
                  <div className={`calendar-task status-${tarea.estado}`} key={tarea.id} title={tarea.nombre}>
                    {tarea.nombre}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        <p className="calendar-note">Las tareas sin fecha límite no aparecen en el calendario.</p>
      </section>
    </main>
  )
}

/* Componente raíz de la aplicación. Define la barra superior compartida
   y las rutas que muestran la lista de tareas o el calendario. */
function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span>Multi<span className="brand-accent">Tareas</span></span>
        </Link>
        <nav aria-label="Navegación principal" className="main-nav">
          <NavLink end to="/">Mis tareas</NavLink>
          <NavLink to="/calendario">Calendario</NavLink>
        </nav>
        <div className="profile-mark" aria-label="Perfil personal">Oscar</div>
      </header>
      <Routes>
        <Route element={<ListaTareas />} path="/" />
        <Route element={<Calendario />} path="/calendario" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </div>
  )
}

export default App
