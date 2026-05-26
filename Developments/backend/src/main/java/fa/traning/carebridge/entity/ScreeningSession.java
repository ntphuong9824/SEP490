package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Entity
@Table(name = "screening_sessions")
@Getter
@Setter
public class ScreeningSession extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @Enumerated(EnumType.STRING)
    private TriageLevel triageLevel;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL)
    private List<ScreeningAnswer> answers;

    @OneToOne(mappedBy = "session", cascade = CascadeType.ALL)
    private TriageAlert triageAlert;

    @Column(columnDefinition = "TEXT")
    private String chatHistory;

    @Column(columnDefinition = "TEXT")
    private String summary;

    private String category; // "PREGNANCY" or "BABY"

    public enum TriageLevel {
        GREEN, YELLOW, RED
    }
}
