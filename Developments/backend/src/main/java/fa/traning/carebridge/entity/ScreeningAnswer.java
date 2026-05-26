package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "screening_answers")
@Getter
@Setter
public class ScreeningAnswer extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "session_id", nullable = false)
    @JsonIgnore
    private ScreeningSession session;

    @ManyToOne
    @JoinColumn(name = "question_id", nullable = false)
    private ScreeningQuestion question;

    @Column(nullable = false)
    private String answerValue;

    private boolean isRisk;
}
