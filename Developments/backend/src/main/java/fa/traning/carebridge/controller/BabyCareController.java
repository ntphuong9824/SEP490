package fa.traning.carebridge.controller;

import fa.traning.carebridge.entity.BabyProfile;
import fa.traning.carebridge.entity.HealthMetric;
import fa.traning.carebridge.entity.Vaccination;
import fa.traning.carebridge.service.BabyCareService;
import fa.traning.carebridge.service.MetricService;
import fa.traning.carebridge.service.VaccinationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/baby-care")
@RequiredArgsConstructor
public class BabyCareController {
    private final BabyCareService babyCareService;
    private final MetricService metricService;
    private final VaccinationService vaccinationService;

    @PostMapping("/profile")
    public ResponseEntity<BabyProfile> createProfile(@RequestBody BabyProfile babyProfile) {
        return ResponseEntity.ok(babyCareService.createBabyProfile(babyProfile));
    }

    @GetMapping("/profile/patient/{patientId}")
    public ResponseEntity<java.util.List<BabyProfile>> getProfileByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(babyCareService.getBabiesByPatient(patientId));
    }

    @PostMapping("/metrics")
    public ResponseEntity<HealthMetric> recordMetric(
            @RequestBody HealthMetric metric,
            @RequestParam(required = false) Long babyId) {
        if (babyId != null) {
            metric.setBabyProfile(babyCareService.getBabyById(babyId));
        }
        return ResponseEntity.ok(metricService.recordMetric(metric));
    }

    @GetMapping("/metrics/{babyId}")
    public ResponseEntity<List<HealthMetric>> getMetrics(@PathVariable Long babyId) {
        return ResponseEntity.ok(metricService.getMetricsForBaby(babyId));
    }

    @PostMapping("/vaccinations")
    public ResponseEntity<Vaccination> scheduleVaccination(
            @RequestBody Vaccination vaccination,
            @RequestParam(required = false) Long babyId) {
        if (babyId != null) {
            vaccination.setBabyProfile(babyCareService.getBabyById(babyId));
        }
        return ResponseEntity.ok(vaccinationService.scheduleVaccination(vaccination));
    }

    @GetMapping("/vaccinations/{babyId}")
    public ResponseEntity<List<Vaccination>> getVaccinations(@PathVariable Long babyId) {
        return ResponseEntity.ok(vaccinationService.getVaccinationsForBaby(babyId));
    }

    @PatchMapping("/vaccinations/{id}/status")
    public ResponseEntity<Vaccination> updateVaccinationStatus(
            @PathVariable Long id,
            @RequestParam Vaccination.VaccinationStatus status) {
        return ResponseEntity.ok(vaccinationService.updateVaccinationStatus(id, status));
    }

    @PatchMapping("/vaccinations/{id}/confirm")
    public ResponseEntity<Vaccination> confirmVaccination(
            @PathVariable Long id,
            @RequestParam String role) {
        return ResponseEntity.ok(vaccinationService.confirmVaccination(id, role));
    }
}
