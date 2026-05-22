package com.clinica.controller;

import com.clinica.helpers.DateTimeUtils;
import com.clinica.model.*;
import com.clinica.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/turnos")
public class TurnosController {

    @Autowired private TurnoRepository turnoRepository;
    @Autowired private PacienteRepository pacienteRepository;
    @Autowired private MedicoRepository medicoRepository;

    @GetMapping
    public List<Turno> getAll() {
        return turnoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Integer id) {
        return turnoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> crearTurno(@RequestBody TurnoRequest req) {
        Paciente paciente = pacienteRepository.findById(req.pacienteId).orElse(null);
        if (paciente == null)
            return ResponseEntity.status(404).body(Map.of("mensaje", "Paciente no encontrado."));

        verificarDesbloqueo(paciente);

        if (Boolean.TRUE.equals(paciente.getBloqueado()))
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El paciente se encuentra bloqueado para agendar turnos online."));

        if (!medicoRepository.existsById(req.medicoId))
            return ResponseEntity.status(404).body(Map.of("mensaje", "Médico no encontrado."));

        boolean conflicto = turnoRepository.existsByMedicoIdAndFechaHoraAndEstadoNot(
                req.medicoId, req.fechaHora, EstadoTurno.Cancelado);
        if (conflicto)
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El médico ya tiene un turno en ese horario."));

        Turno turno = new Turno();
        turno.setPacienteId(paciente.getId());
        turno.setMedicoId(req.medicoId);
        turno.setFechaHora(req.fechaHora);
        turno.setMotivo(req.motivo);
        turno.setFechaCreacion(LocalDateTime.now());
        turno.setEstado(EstadoTurno.Pendiente);

        return ResponseEntity.status(201).body(turnoRepository.save(turno));
    }

    @PostMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelarTurno(@PathVariable Integer id) {
        Turno turno = turnoRepository.findById(id).orElse(null);
        if (turno == null) return ResponseEntity.notFound().build();

        long horasRestantes = ChronoUnit.HOURS.between(LocalDateTime.now(), turno.getFechaHora());
        if (horasRestantes < 24) {
            turno.setEstado(EstadoTurno.NoShow);
            turnoRepository.save(turno);
            aplicarNoShowPolicy(turno.getPacienteId());
            return ResponseEntity.ok(Map.of("mensaje", "Turno cancelado y registrado como NoShow por cancelación tardía."));
        }

        turno.setEstado(EstadoTurno.Cancelado);
        turnoRepository.save(turno);
        return ResponseEntity.ok(Map.of("mensaje", "Turno cancelado correctamente."));
    }

    @PostMapping("/{id}/ausencia")
    public ResponseEntity<?> marcarAusencia(@PathVariable Integer id) {
        Turno turno = turnoRepository.findById(id).orElse(null);
        if (turno == null) return ResponseEntity.notFound().build();

        if (!DateTimeUtils.isWithinCancellationWindow(turno.getFechaHora()))
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La ausencia solo puede registrarse dentro de las 24 horas del turno."));

        turno.setEstado(EstadoTurno.NoShow);
        turnoRepository.save(turno);
        aplicarNoShowPolicy(turno.getPacienteId());
        return ResponseEntity.ok(Map.of("mensaje", "Ausencia registrada."));
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<?> actualizarEstado(@PathVariable Integer id, @RequestBody ActualizarEstadoRequest req) {
        Turno turno = turnoRepository.findById(id).orElse(null);
        if (turno == null) return ResponseEntity.notFound().build();

        turno.setEstado(req.estado);
        return ResponseEntity.ok(turnoRepository.save(turno));
    }

    private void aplicarNoShowPolicy(Integer pacienteId) {
        Paciente paciente = pacienteRepository.findById(pacienteId).orElse(null);
        if (paciente == null) return;

        paciente.setNoShowCount(Optional.ofNullable(paciente.getNoShowCount()).orElse(0) + 1);
        pacienteRepository.save(paciente);

        if (paciente.getNoShowCount() >= 3) {
            paciente.setBloqueado(true);
            paciente.setFechaBloqueo(LocalDateTime.now());
            pacienteRepository.save(paciente);
        }
    }

    private void verificarDesbloqueo(Paciente paciente) {
        if (Boolean.TRUE.equals(paciente.getBloqueado()) && paciente.getFechaBloqueo() != null) {
            long diasBloqueado = ChronoUnit.DAYS.between(paciente.getFechaBloqueo(), LocalDateTime.now());
            if (diasBloqueado >= 30) {
                paciente.setBloqueado(false);
                paciente.setFechaBloqueo(null);
                paciente.setNoShowCount(0);
                pacienteRepository.save(paciente);
            }
        }
    }

    static class TurnoRequest {
        public Integer pacienteId;
        public Integer medicoId;
        public LocalDateTime fechaHora;
        public String motivo;
    }

    static class ActualizarEstadoRequest {
        public EstadoTurno estado;
    }
}
