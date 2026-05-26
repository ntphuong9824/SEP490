package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.ScreeningSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScreeningSessionRepository extends JpaRepository<ScreeningSession, Long> {
    List<ScreeningSession> findByPatient_Id(Long patientId);
}
