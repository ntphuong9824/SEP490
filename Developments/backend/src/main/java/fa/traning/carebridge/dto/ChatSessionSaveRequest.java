package fa.traning.carebridge.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatSessionSaveRequest {
    private String username;
    private String triageLevel;
    private String chatHistory;
    private String summary;
    private String category;
}
