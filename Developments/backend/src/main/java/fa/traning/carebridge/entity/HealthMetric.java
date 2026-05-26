package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "health_metrics")
@Getter
@Setter
public class HealthMetric extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "baby_profile_id", nullable = true)
    @JsonIgnore
    private BabyProfile babyProfile;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = true)
    private Patient patient;

    @Column(nullable = false)
    private String metricType; // e.g., WEIGHT, HEIGHT, HEAD_CIRCUMFERENCE

    @Column(nullable = false)
    private Double value;

    private String unit;

    @Column(nullable = false)
    private LocalDateTime measuredAt;
}
