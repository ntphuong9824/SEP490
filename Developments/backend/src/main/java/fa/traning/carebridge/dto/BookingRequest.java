package fa.traning.carebridge.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookingRequest {
    private String username;
    private String date;
    private String time;
    private String reason;
    private Long babyId;
    private String category; // "PREGNANCY", "BABY", or "PSYCHOLOGY"
}
