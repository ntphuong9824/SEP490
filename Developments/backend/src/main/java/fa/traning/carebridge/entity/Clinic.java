package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "clinics")
@Getter
@Setter
public class Clinic extends BaseEntity {
    @Column(nullable = false)
    private String name;

    private String address;
    private String phoneNumber;
    private String specialization;

    @OneToMany(mappedBy = "clinic")
    @JsonIgnore
    private List<Doctor> doctors;
}
