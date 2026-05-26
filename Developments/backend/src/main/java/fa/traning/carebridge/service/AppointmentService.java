package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.Appointment;
import fa.traning.carebridge.entity.Patient;
import fa.traning.carebridge.entity.User;
import fa.traning.carebridge.entity.BabyProfile;
import fa.traning.carebridge.dto.BookingRequest;
import fa.traning.carebridge.repository.AppointmentRepository;
import fa.traning.carebridge.repository.PatientRepository;
import fa.traning.carebridge.repository.UserRepository;
import fa.traning.carebridge.repository.DoctorRepository;
import fa.traning.carebridge.repository.BabyProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final BabyProfileRepository babyProfileRepository;

    public Appointment scheduleAppointment(Appointment appointment) {
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment bookAppointment(BookingRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Patient patient = patientRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        
        LocalDate date = LocalDate.parse(request.getDate());
        LocalTime time = LocalTime.parse(request.getTime());
        appointment.setAppointmentTime(LocalDateTime.of(date, time));
        
        appointment.setReason(request.getReason());
        appointment.setStatus(Appointment.AppointmentStatus.PENDING); // Set to PENDING to let managers match doctors
        
        // Set category (defaulting to PREGNANCY)
        String category = request.getCategory() != null ? request.getCategory() : "PREGNANCY";
        appointment.setCategory(category);
        
        // Auto-assign doctor based on category
        if ("BABY".equals(category) && request.getBabyId() != null) {
            BabyProfile baby = babyProfileRepository.findById(request.getBabyId())
                    .orElseThrow(() -> new RuntimeException("Baby profile not found"));
            appointment.setBabyProfile(baby);
            
            if (baby.getDoctor() != null) {
                appointment.setDoctor(baby.getDoctor());
            }
        } else if ("PSYCHOLOGY".equals(category)) {
            if (patient.getPsychologist() != null) {
                appointment.setDoctor(patient.getPsychologist());
            }
        } else {
            // Default: PREGNANCY
            if (patient.getDoctor() != null) {
                appointment.setDoctor(patient.getDoctor());
            }
        }

        // Concurrency Control: check slot conflict if doctor is assigned
        if (appointment.getDoctor() != null) {
            boolean hasConflict = appointmentRepository.existsByDoctor_IdAndAppointmentTimeAndStatusIn(
                    appointment.getDoctor().getId(),
                    appointment.getAppointmentTime(),
                    List.of(Appointment.AppointmentStatus.CONFIRMED, Appointment.AppointmentStatus.SCHEDULED)
            );
            if (hasConflict) {
                throw new RuntimeException("Bác sĩ đã có lịch hẹn được xác nhận vào khung giờ này. Vui lòng chọn khung giờ khác!");
            }
        }

        return appointmentRepository.save(appointment);
    }

    public List<Appointment> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatient_Id(patientId);
    }

    public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctor_IdOrDoctorIsNull(doctorId);
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Transactional
    public Appointment assignDoctor(Long appointmentId, Long doctorId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        
        fa.traning.carebridge.entity.Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        // Concurrency Control: check slot conflict
        boolean hasConflict = appointmentRepository.existsByDoctor_IdAndAppointmentTimeAndStatusIn(
                doctor.getId(),
                appointment.getAppointmentTime(),
                List.of(Appointment.AppointmentStatus.CONFIRMED, Appointment.AppointmentStatus.SCHEDULED)
        );
        if (hasConflict) {
            throw new RuntimeException("Bác sĩ đã có lịch hẹn được xác nhận vào khung giờ này. Vui lòng chọn khung giờ khác!");
        }

        appointment.setDoctor(doctor);
        appointment.setStatus(Appointment.AppointmentStatus.CONFIRMED);
        
        // Determine how to pair this doctor permanently based on appointment category
        String category = appointment.getCategory();
        if ("BABY".equals(category) && appointment.getBabyProfile() != null) {
            BabyProfile baby = appointment.getBabyProfile();
            if (baby.getDoctor() == null) {
                baby.setDoctor(doctor);
                babyProfileRepository.save(baby);
            }
        } else if ("PSYCHOLOGY".equals(category)) {
            Patient patient = appointment.getPatient();
            if (patient != null && patient.getPsychologist() == null) {
                patient.setPsychologist(doctor);
                patientRepository.save(patient);
            }
        } else {
            // Default: PREGNANCY
            Patient patient = appointment.getPatient();
            if (patient != null && patient.getDoctor() == null) {
                patient.setDoctor(doctor);
                patientRepository.save(patient);
            }
        }

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment updateStatus(Long appointmentId, Appointment.AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        
        if (status == Appointment.AppointmentStatus.CANCELLED) {
            appointment.setDoctor(null);
            appointment.setStatus(Appointment.AppointmentStatus.PENDING);
        } else {
            appointment.setStatus(status);
        }
        
        if (appointment.getDoctor() == null && status == Appointment.AppointmentStatus.CONFIRMED) {
            doctorRepository.findById(1L).ifPresent(appointment::setDoctor);
        }
        
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment confirmAppointmentByDoctor(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        if (appointment.getAppointmentTime().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Chỉ được xác nhận hoàn thành sau khi đã đến giờ khám!");
        }
        appointment.setDoctorConfirmed(true);
        if (appointment.isPatientConfirmed()) {
            appointment.setStatus(Appointment.AppointmentStatus.COMPLETED);
        }
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment confirmAppointmentByPatient(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        if (appointment.getAppointmentTime().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Chỉ được xác nhận hoàn thành sau khi đã đến giờ khám!");
        }
        appointment.setPatientConfirmed(true);
        if (appointment.isDoctorConfirmed()) {
            appointment.setStatus(Appointment.AppointmentStatus.COMPLETED);
        }
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment cancelAppointmentByPatient(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        appointment.setStatus(Appointment.AppointmentStatus.CANCELLED);
        return appointmentRepository.save(appointment);
    }
}
