package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.HealthProfile;
import fa.traning.carebridge.entity.Patient;
import fa.traning.carebridge.repository.HealthProfileRepository;
import fa.traning.carebridge.repository.PatientRepository;
import fa.traning.carebridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PatientService {
    private final PatientRepository patientRepository;
    private final HealthProfileRepository healthProfileRepository;
    private final UserRepository userRepository;

    public Patient createPatient(Patient patient) {
        return patientRepository.save(patient);
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
    }

    public Patient getPatientByUserId(Long userId) {
        return patientRepository.findByUser_Id(userId)
                .orElseThrow(() -> new RuntimeException("Patient not found for this user"));
    }

    @Transactional
    public Patient getPatientByUsername(String username) {
        return patientRepository.findByUser_Username(username)
                .orElseGet(() -> {
                    return userRepository.findByUsername(username)
                            .map(user -> {
                                Patient newPatient = new Patient();
                                newPatient.setUser(user);
                                return patientRepository.save(newPatient);
                            })
                            .orElseThrow(() -> new RuntimeException("Patient not found for username: " + username));
                });
    }

    @Transactional
    public HealthProfile updateHealthProfile(Long patientId, HealthProfile profile) {
        Patient patient = getPatientById(patientId);
        profile.setPatient(patient);
        return healthProfileRepository.save(profile);
    }

    @Transactional
    public Patient updateOnboarding(Long patientId, String maternalStatus, Integer pregnancyWeeks) {
        Patient patient = getPatientById(patientId);
        patient.setMaternalStatus(maternalStatus);
        patient.setPregnancyWeeks(pregnancyWeeks);
        return patientRepository.save(patient);
    }
}
