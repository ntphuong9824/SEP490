package fa.traning.carebridge.controller;

import fa.traning.carebridge.entity.Doctor;
import fa.traning.carebridge.entity.User;
import fa.traning.carebridge.repository.DoctorRepository;
import fa.traning.carebridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class DoctorController {
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Doctor>> getAllDoctors() {
        return ResponseEntity.ok(doctorRepository.findAll());
    }

    @GetMapping("/clinic/{clinicId}")
    public ResponseEntity<List<Doctor>> getDoctorsByClinic(@PathVariable Long clinicId) {
        return ResponseEntity.ok(doctorRepository.findByClinic_Id(clinicId));
    }

    @GetMapping("/specialization/{spec}")
    public ResponseEntity<List<Doctor>> getDoctorsBySpecialization(@PathVariable String spec) {
        return ResponseEntity.ok(doctorRepository.findBySpecializationContainingIgnoreCase(spec));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doctor> getDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found")));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<Doctor> getDoctorByUsername(@PathVariable String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(doctorRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new RuntimeException("Doctor not found for user: " + username)));
    }
}
