import { render, screen } from '@testing-library/react'
import { FlightLoader } from './FlightLoader'

test('anuncia la carga con el texto; el avión es decorativo', () => {
  const { container } = render(<FlightLoader>Cargando colección…</FlightLoader>)

  expect(screen.getByRole('status')).toHaveTextContent('Cargando colección…')
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})

test('el avión vuela en bucle mientras carga', () => {
  const { container } = render(<FlightLoader>Cargando…</FlightLoader>)

  expect(container.querySelector('animateMotion')).toHaveAttribute('repeatCount', 'indefinite')
})
