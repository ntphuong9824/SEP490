package fa.traning.carebridge.dto;

import lombok.Data;
import java.util.List;

@Data
public class ScreeningAnswerRequest {
    private Long questionId;
    private String answerValue;
    private boolean isRisk;
}
