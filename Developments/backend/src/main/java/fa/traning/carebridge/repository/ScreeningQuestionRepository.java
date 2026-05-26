package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.ScreeningQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScreeningQuestionRepository extends JpaRepository<ScreeningQuestion, Long> {
    List<ScreeningQuestion> findByCategory(String category);
}
