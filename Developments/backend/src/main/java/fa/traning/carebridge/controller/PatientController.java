package fa.traning.carebridge.controller;

import fa.traning.carebridge.entity.Patient;
import fa.traning.carebridge.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PatientController {

    private final PatientService patientService;

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getPatientById(@PathVariable Long id) {
        return ResponseEntity.ok(patientService.getPatientById(id));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<Patient> getPatientByUsername(@PathVariable String username) {
        return ResponseEntity.ok(patientService.getPatientByUsername(username));
    }

    @PutMapping("/{id}/onboarding")
    public ResponseEntity<Patient> updateOnboarding(
            @PathVariable Long id,
            @RequestParam String maternalStatus,
            @RequestParam(required = false) Integer pregnancyWeeks) {
        return ResponseEntity.ok(patientService.updateOnboarding(id, maternalStatus, pregnancyWeeks));
    }
}
