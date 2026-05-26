package fa.traning.carebridge.dto;

import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
public class PatientMetricRequest {
    private Long patientId;
    private String metricType;
    private Double value;
    private String unit;
    private LocalDateTime measuredAt;
}
