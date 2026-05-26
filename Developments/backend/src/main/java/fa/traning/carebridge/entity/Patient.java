package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
@Getter
@Setter
public class Patient extends BaseEntity {
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public String getFullName() {
        return user != null ? user.getFullName() : null;
    }

    private LocalDate dateOfBirth;
    private String gender;
    private String address;

    private String maternalStatus; // "PREGNANT" or "GIVEN_BIRTH"
    private Integer pregnancyWeeks; // if pregnant

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor; // Bác sĩ Sản khoa đồng hành cùng mẹ bầu

    @ManyToOne
    @JoinColumn(name = "psychologist_id")
    private Doctor psychologist; // Bác sĩ Tâm lý đồng hành cùng mẹ bầu (nếu cần)

    @OneToOne(mappedBy = "patient", cascade = CascadeType.ALL)
    private HealthProfile healthProfile;
}
