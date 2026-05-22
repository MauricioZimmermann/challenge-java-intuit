import React from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import TurnosList from './pages/TurnosList'
import TurnoNuevo from './pages/TurnoNuevo'
import TurnoDetalle from './pages/TurnoDetalle'
import PacientesList from './pages/PacientesList'

export default function App() {
  return (
    <>
      <nav>
        <NavLink to="/turnos" end>Turnos</NavLink>
        <NavLink to="/turnos/nuevo">Nuevo turno</NavLink>
        <NavLink to="/pacientes">Pacientes</NavLink>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<TurnosList />} />
          <Route path="/turnos" element={<TurnosList />} />
          <Route path="/turnos/nuevo" element={<TurnoNuevo />} />
          <Route path="/turnos/:id" element={<TurnoDetalle />} />
          <Route path="/pacientes" element={<PacientesList />} />
        </Routes>
      </main>
    </>
  )
}
