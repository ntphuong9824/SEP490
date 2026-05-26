package fa.traning.carebridge.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "screening_questions")
@Getter
@Setter
public class ScreeningQuestion extends BaseEntity {
    @Column(nullable = false)
    private String questionText;

    @Column(nullable = false)
    private String category; // e.g., PREGNANCY, POSTPARTUM, CHILD

    private boolean isRequired = true;
}
