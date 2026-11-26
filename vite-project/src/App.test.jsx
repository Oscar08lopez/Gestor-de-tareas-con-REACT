import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { TareasProvider } from './context/TareasContext.jsx'

/* Esta ayuda prepara la aplicación para una prueba.
   Agrega los proveedores necesarios y permite abrir una página específica
   dentro de una memoria temporal simulada. */
function renderApp(initialEntry = '/') {
  return render(
    <ChakraProvider value={defaultSystem}>
      <TareasProvider>
        <MemoryRouter
          future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
          initialEntries={[initialEntry]}
        >
          <App />
        </MemoryRouter>
      </TareasProvider>
    </ChakraProvider>,
  )
}

/* Estas pruebas comprueban la experiencia completa del usuario:
   crear, editar y borrar tareas; cambiar estados y filtros; y navegar al calendario. */
describe('aplicación de tareas', () => {
  test('permite crear, editar y eliminar tareas', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByRole('textbox', { name: 'Nombre de la tarea' }), 'Preparar informe')
    await user.type(screen.getByRole('textbox', { name: 'Descripción' }), 'Resumen mensual')
    await user.click(screen.getByRole('button', { name: 'Crear tarea' }))

    expect(screen.getByText('Preparar informe')).toBeInTheDocument()
    expect(screen.getByText('Resumen mensual')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Editar Preparar informe' }))
    const nombre = screen.getByRole('textbox', { name: 'Nombre de la tarea' })
    await user.clear(nombre)
    await user.type(nombre, 'Informe final')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByText('Informe final')).toBeInTheDocument()
    expect(screen.queryByText('Preparar informe')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Eliminar Informe final' }))
    expect(screen.queryByText('Informe final')).not.toBeInTheDocument()
  })

  test('permite cambiar el estado y filtrar las tareas', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Cambiar estado de Enviar actualización semanal' }))
    expect(screen.getByRole('button', { name: 'Cambiar estado de Enviar actualización semanal' }))
      .toHaveTextContent('En progreso')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por estado' }), 'completada')
    expect(screen.getByText('Organizar archivos del proyecto')).toBeInTheDocument()
    expect(screen.queryByText('Enviar actualización semanal')).not.toBeInTheDocument()
  })

  test('navega al calendario y muestra tareas con fecha límite', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('link', { name: 'Calendario' }))

    expect(screen.getByRole('heading', { name: 'Calendario' })).toBeInTheDocument()
    expect(screen.getByText('Terminar propuesta de diseño')).toBeInTheDocument()
  })

  test('muestra la vista del calendario directamente en su ruta', () => {
    renderApp('/calendario')
    expect(screen.getByRole('heading', { name: 'Calendario' })).toBeInTheDocument()
  })
})
