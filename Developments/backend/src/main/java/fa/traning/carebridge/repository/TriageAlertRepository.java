package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.TriageAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface TriageAlertRepository extends JpaRepository<TriageAlert, Long> {
    Optional<TriageAlert> findBySession_Id(Long sessionId);
}
