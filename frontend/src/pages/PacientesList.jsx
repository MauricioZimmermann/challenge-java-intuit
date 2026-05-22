import React, { useEffect, useState } from 'react'
import { pacientesApi } from '../services/api'

export default function PacientesList() {
  const [pacientes, setPacientes] = useState([])

  useEffect(() => {
    pacientesApi.getAll()
      .then(res => setPacientes(res.data))
      .catch(() => alert('Error al procesar la solicitud'))
  }, [])

  const eliminar = async (id) => {
    try {
      await pacientesApi.delete(id)
      setPacientes(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al procesar la solicitud'
      alert(msg)
    }
  }

  return (
    <div>
      <h2>Pacientes</h2>
      {pacientes.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>DNI</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>No-shows</th>
              <th>Bloqueado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map(p => (
              <tr key={p.id} style={{ opacity: p.isActive === false ? 0.45 : 1 }}>
                <td>{p.id}</td>
                <td>{p.nombreCompleto}{p.isActive === false && <span style={{ color: '#999', fontSize: '12px', marginLeft: '8px' }}>(inactivo)</span>}</td>
                <td>{p.dni}</td>
                <td>{p.email}</td>
                <td>{p.telefono}</td>
                <td>{p.noShowCount}</td>
                <td>{p.bloqueado ? 'Sí' : 'No'}</td>
                <td>
                  {p.isActive !== false
                    ? <button className="btn-danger" onClick={() => eliminar(p.id)}>Eliminar</button>
                    : <span style={{ color: '#aaa', fontSize: '13px' }}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No hay pacientes registrados.</p>
      )}
    </div>
  )
}
