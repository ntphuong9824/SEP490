package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.ScreeningQuestion;
import fa.traning.carebridge.repository.ScreeningQuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {
    private final ScreeningQuestionRepository questionRepository;

    public List<ScreeningQuestion> getQuestionsByCategory(String category) {
        return questionRepository.findByCategory(category);
    }

    public ScreeningQuestion createQuestion(ScreeningQuestion question) {
        return questionRepository.save(question);
    }
}
