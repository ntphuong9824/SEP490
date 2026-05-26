package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.HealthMetric;
import fa.traning.carebridge.repository.HealthMetricRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MetricService {
    private final HealthMetricRepository healthMetricRepository;

    public HealthMetric recordMetric(HealthMetric metric) {
        return healthMetricRepository.save(metric);
    }

    public List<HealthMetric> getMetricsForBaby(Long babyProfileId) {
        return healthMetricRepository.findByBabyProfile_IdOrderByMeasuredAtAsc(babyProfileId);
    }

    public List<HealthMetric> getMetricsForPatient(Long patientId) {
        return healthMetricRepository.findByPatient_IdOrderByMeasuredAtAsc(patientId);
    }

    public List<HealthMetric> getMetricsForPatientAndType(Long patientId, String metricType) {
        return healthMetricRepository.findByPatient_IdAndMetricTypeOrderByMeasuredAtAsc(patientId, metricType);
    }
}
