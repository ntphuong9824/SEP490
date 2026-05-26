package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "baby_profiles")
@Getter
@Setter
public class BabyProfile extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient; // The mother/guardian

    @Column(nullable = false)
    private String babyName;

    private LocalDate dateOfBirth;
    private String gender;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor; // Bác sĩ Nhi khoa đồng hành cùng bé sơ sinh

    @OneToMany(mappedBy = "babyProfile", cascade = CascadeType.ALL)
    private List<HealthMetric> healthMetrics;

    @OneToMany(mappedBy = "babyProfile", cascade = CascadeType.ALL)
    private List<Vaccination> vaccinations;
}
