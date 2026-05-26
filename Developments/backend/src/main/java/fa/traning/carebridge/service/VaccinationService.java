package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.Vaccination;
import fa.traning.carebridge.repository.VaccinationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VaccinationService {
    private final VaccinationRepository vaccinationRepository;

    public Vaccination scheduleVaccination(Vaccination vaccination) {
        return vaccinationRepository.save(vaccination);
    }

    public List<Vaccination> getVaccinationsForBaby(Long babyProfileId) {
        return vaccinationRepository.findByBabyProfile_Id(babyProfileId);
    }

    public Vaccination updateVaccinationStatus(Long vaccinationId, Vaccination.VaccinationStatus status) {
        Vaccination vaccination = vaccinationRepository.findById(vaccinationId)
                .orElseThrow(() -> new RuntimeException("Vaccination record not found"));
        vaccination.setStatus(status);
        return vaccinationRepository.save(vaccination);
    }

    public Vaccination confirmVaccination(Long id, String role) {
        Vaccination vaccination = vaccinationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vaccination record not found"));

        if ("PATIENT".equalsIgnoreCase(role)) {
            vaccination.setPatientConfirmed(true);
        } else if ("DOCTOR".equalsIgnoreCase(role)) {
            vaccination.setDoctorConfirmed(true);
        }

        if (Boolean.TRUE.equals(vaccination.getPatientConfirmed()) && Boolean.TRUE.equals(vaccination.getDoctorConfirmed())) {
            vaccination.setStatus(Vaccination.VaccinationStatus.COMPLETED);
            vaccination.setActualDate(java.time.LocalDate.now());
        }

        return vaccinationRepository.save(vaccination);
    }
}
