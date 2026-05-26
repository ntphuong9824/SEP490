package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "vaccinations")
@Getter
@Setter
public class Vaccination extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "baby_profile_id", nullable = false)
    @JsonIgnore
    private BabyProfile babyProfile;

    @Column(nullable = false)
    private String vaccineName;

    private LocalDate scheduledDate;
    private LocalDate actualDate;

    @Enumerated(EnumType.STRING)
    private VaccinationStatus status;

    private Boolean patientConfirmed = false;
    private Boolean doctorConfirmed = false;

    public enum VaccinationStatus {
        SCHEDULED, COMPLETED, OVERDUE, CANCELLED
    }
}
