package fa.traning.carebridge.controller;

import fa.traning.carebridge.entity.Appointment;
import fa.traning.carebridge.dto.BookingRequest;
import fa.traning.carebridge.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AppointmentController {
    private final AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<Appointment> scheduleAppointment(@RequestBody Appointment appointment) {
        return ResponseEntity.ok(appointmentService.scheduleAppointment(appointment));
    }

    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@RequestBody BookingRequest request) {
        System.out.println("====== VÀO API ĐẶT LỊCH: " + request.getUsername() + " ======");
        return ResponseEntity.ok(appointmentService.bookAppointment(request));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>> getPatientAppointments(@PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByPatient(patientId));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctor(doctorId));
    }

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @PatchMapping("/{id}/assign-doctor")
    public ResponseEntity<Appointment> assignDoctor(
            @PathVariable Long id,
            @RequestParam Long doctorId) {
        return ResponseEntity.ok(appointmentService.assignDoctor(id, doctorId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Appointment> updateStatus(
            @PathVariable Long id,
            @RequestParam Appointment.AppointmentStatus status) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, status));
    }

    @PatchMapping("/{id}/doctor-confirm")
    public ResponseEntity<Appointment> confirmByDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.confirmAppointmentByDoctor(id));
    }

    @PatchMapping("/{id}/patient-confirm")
    public ResponseEntity<Appointment> confirmByPatient(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.confirmAppointmentByPatient(id));
    }

    @PatchMapping("/{id}/patient-cancel")
    public ResponseEntity<Appointment> cancelByPatient(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.cancelAppointmentByPatient(id));
    }
}
