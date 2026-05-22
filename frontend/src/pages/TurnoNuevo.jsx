import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { turnosApi, pacientesApi, medicosApi } from '../services/api'

export default function TurnoNuevo() {
  const [form, setForm] = useState({ pacienteId: '', medicoId: '', fechaHora: '', motivo: '' })
  const [pacientes, setPacientes] = useState([])
  const [medicos, setMedicos] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([pacientesApi.getAll(), medicosApi.getAll()])
      .then(([pRes, mRes]) => {
        setPacientes(pRes.data)
        setMedicos(mRes.data)
      })
      .catch(() => alert('Error al procesar la solicitud'))
  }, [])

  const guardar = async () => {
    try {
      await turnosApi.create({
        pacienteId: Number(form.pacienteId),
        medicoId: Number(form.medicoId),
        fechaHora: form.fechaHora,
        motivo: form.motivo
      })
      navigate('/turnos')
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al procesar la solicitud'
      alert(msg)
    }
  }

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  return (
    <div className="card" style={{ maxWidth: '560px', margin: '0 auto' }}>
      <h2>Nuevo turno</h2>
      <div className="form-group">
        <label>Paciente</label>
        <select value={form.pacienteId} onChange={set('pacienteId')}>
          <option value="">Seleccioná un paciente</option>
          {pacientes.filter(p => p.isActive !== false).map(p => (
            <option key={p.id} value={p.id}>{p.nombreCompleto} — DNI {p.dni}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Médico</label>
        <select value={form.medicoId} onChange={set('medicoId')}>
          <option value="">Seleccioná un médico</option>
          {medicos.map(m => (
            <option key={m.id} value={m.id}>{m.nombreCompleto} — {m.especialidad}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Fecha y hora</label>
        <input type="datetime-local" value={form.fechaHora} onChange={set('fechaHora')} />
      </div>
      <div className="form-group">
        <label>Motivo</label>
        <input type="text" value={form.motivo} onChange={set('motivo')} placeholder="Motivo de la consulta" />
      </div>
      <button onClick={guardar}>Confirmar turno</button>
    </div>
  )
}
