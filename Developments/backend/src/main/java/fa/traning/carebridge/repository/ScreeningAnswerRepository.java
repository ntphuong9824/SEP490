package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.ScreeningAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScreeningAnswerRepository extends JpaRepository<ScreeningAnswer, Long> {
    List<ScreeningAnswer> findBySession_Id(Long sessionId);
}
