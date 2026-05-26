package fa.traning.carebridge.dto;

import lombok.Data;
import java.util.List;

@Data
public class ScreeningSubmissionRequest {
    private Long sessionId;
    private List<ScreeningAnswerRequest> answers;
}
