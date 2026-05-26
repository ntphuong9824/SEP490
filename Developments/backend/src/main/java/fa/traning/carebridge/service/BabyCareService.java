package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.BabyProfile;
import fa.traning.carebridge.repository.BabyProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BabyCareService {
    private final BabyProfileRepository babyProfileRepository;

    public BabyProfile createBabyProfile(BabyProfile babyProfile) {
        if (babyProfile.getPatient() == null) {
            throw new RuntimeException("Mother/Guardian patient is required");
        }
        return babyProfileRepository.save(babyProfile);
    }

    public BabyProfile getBabyByPatient(Long patientId) {
        return babyProfileRepository.findByPatient_Id(patientId)
                .orElseThrow(() -> new RuntimeException("Baby profile not found for this patient"));
    }

    public java.util.List<BabyProfile> getBabiesByPatient(Long patientId) {
        return babyProfileRepository.findAllByPatient_Id(patientId);
    }

    public BabyProfile getBabyById(Long babyId) {
        return babyProfileRepository.findById(babyId)
                .orElseThrow(() -> new RuntimeException("Baby profile not found with ID: " + babyId));
    }
}
