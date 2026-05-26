package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "triage_alerts")
@Getter
@Setter
public class TriageAlert extends BaseEntity {
    @OneToOne
    @JoinColumn(name = "session_id", nullable = false)
    @JsonIgnore
    private ScreeningSession session;

    private String alertType;

    @Column(columnDefinition = "TEXT")
    private String actionGuidance;

    private boolean isResolved = false;
}
