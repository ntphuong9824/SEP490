package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatient_Id(Long patientId);
    List<Appointment> findByDoctor_Id(Long doctorId);
    List<Appointment> findByDoctor_IdOrDoctorIsNull(Long doctorId);
    boolean existsByDoctor_IdAndAppointmentTimeAndStatusIn(
        Long doctorId, 
        java.time.LocalDateTime appointmentTime, 
        List<Appointment.AppointmentStatus> statuses
    );
}
