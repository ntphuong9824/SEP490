package fa.traning.carebridge.controller;

import fa.traning.carebridge.dto.PatientMetricRequest;
import fa.traning.carebridge.entity.HealthMetric;
import fa.traning.carebridge.entity.Patient;
import fa.traning.carebridge.service.MetricService;
import fa.traning.carebridge.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/patient-metrics")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PatientMetricController {

    private final MetricService metricService;
    private final PatientService patientService;

    @PostMapping
    public ResponseEntity<HealthMetric> recordPatientMetric(@RequestBody PatientMetricRequest request) {
        Patient patient = patientService.getPatientById(request.getPatientId());
        
        HealthMetric metric = new HealthMetric();
        metric.setPatient(patient);
        metric.setMetricType(request.getMetricType());
        metric.setValue(request.getValue());
        metric.setUnit(request.getUnit());
        
        if (request.getMeasuredAt() != null) {
            metric.setMeasuredAt(request.getMeasuredAt());
        } else {
            metric.setMeasuredAt(LocalDateTime.now());
        }
        
        HealthMetric savedMetric = metricService.recordMetric(metric);
        return ResponseEntity.ok(savedMetric);
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<HealthMetric>> getPatientMetrics(@PathVariable Long patientId) {
        return ResponseEntity.ok(metricService.getMetricsForPatient(patientId));
    }

    @GetMapping("/patient/{patientId}/type/{metricType}")
    public ResponseEntity<List<HealthMetric>> getPatientMetricsByType(
            @PathVariable Long patientId,
            @PathVariable String metricType) {
        return ResponseEntity.ok(metricService.getMetricsForPatientAndType(patientId, metricType));
    }
}
