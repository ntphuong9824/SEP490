package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
@Getter
@Setter
public class Appointment extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @ManyToOne
    @JoinColumn(name = "baby_profile_id")
    private BabyProfile babyProfile; // Null if it is for the mother

    @Column(nullable = false)
    private LocalDateTime appointmentTime;

    private String reason;

    private String category = "PREGNANCY"; // "PREGNANCY", "BABY", "PSYCHOLOGY"

    @Enumerated(EnumType.STRING)
    private AppointmentStatus status;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean doctorConfirmed = false;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean patientConfirmed = false;

    public enum AppointmentStatus {
        PENDING, CONFIRMED, SCHEDULED, COMPLETED, CANCELLED, NO_SHOW
    }
}
