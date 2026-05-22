import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { turnosApi } from '../services/api'

export default function TurnosList() {
  const [turnos, setTurnos] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    turnosApi.getAll()
      .then(res => setTurnos(res.data))
      .catch(() => alert('Error al procesar la solicitud'))
  }, [])

  const cancelar = async (id) => {
    try {
      const res = await turnosApi.cancelar(id)
      alert(res.data.mensaje || 'Turno cancelado.')
      const updated = await turnosApi.getAll()
      setTurnos(updated.data)
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al procesar la solicitud'
      alert(msg)
    }
  }

  const formatFecha = (fecha) => new Date(fecha).toLocaleString('es-AR')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2>Turnos</h2>
        <button onClick={() => navigate('/turnos/nuevo')}>Nuevo turno</button>
      </div>
      {turnos.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Especialidad</th>
              <th>Fecha y hora</th>
              <th>Estado</th>
              <th>Motivo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {turnos.map(turno => (
              <tr key={turno.id}>
                <td>{turno.id}</td>
                <td>{turno.paciente?.nombreCompleto}</td>
                <td>{turno.medico?.nombreCompleto}</td>
                <td>{turno.medico?.especialidad}</td>
                <td>{formatFecha(turno.fechaHora)}</td>
                <td>
                  <span className={`badge badge-${turno.estado?.toLowerCase()}`}>{turno.estado}</span>
                </td>
                <td>{turno.motivo}</td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Link to={`/turnos/${turno.id}`} className="btn-sm">Ver</Link>
                    <button className="btn-sm btn-sm-danger" onClick={() => cancelar(turno.id)}>Cancelar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No hay turnos registrados.</p>
      )}
    </div>
  )
}
