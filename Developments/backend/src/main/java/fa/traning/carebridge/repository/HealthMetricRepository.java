package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.HealthMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HealthMetricRepository extends JpaRepository<HealthMetric, Long> {
    List<HealthMetric> findByBabyProfile_Id(Long babyProfileId);
    List<HealthMetric> findByBabyProfile_IdOrderByMeasuredAtAsc(Long babyProfileId);
    List<HealthMetric> findByPatient_Id(Long patientId);
    List<HealthMetric> findByPatient_IdOrderByMeasuredAtAsc(Long patientId);
    List<HealthMetric> findByPatient_IdAndMetricTypeOrderByMeasuredAtAsc(Long patientId, String metricType);
}
