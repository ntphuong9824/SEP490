package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.BabyProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface BabyProfileRepository extends JpaRepository<BabyProfile, Long> {
    Optional<BabyProfile> findByPatient_Id(Long patientId);
    java.util.List<BabyProfile> findAllByPatient_Id(Long patientId);
}
