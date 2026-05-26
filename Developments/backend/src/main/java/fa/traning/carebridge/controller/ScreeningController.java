package fa.traning.carebridge.controller;

import fa.traning.carebridge.dto.ScreeningSubmissionRequest;
import fa.traning.carebridge.entity.ScreeningAnswer;
import fa.traning.carebridge.entity.ScreeningQuestion;
import fa.traning.carebridge.entity.ScreeningSession;
import fa.traning.carebridge.repository.ScreeningQuestionRepository;
import fa.traning.carebridge.service.QuestionService;
import fa.traning.carebridge.service.ScreeningService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import fa.traning.carebridge.dto.ChatSessionSaveRequest;

@RestController
@RequestMapping("/api/screening")
@RequiredArgsConstructor
public class ScreeningController {
    private final QuestionService questionService;
    private final ScreeningService screeningService;
    private final ScreeningQuestionRepository questionRepository;

    @GetMapping("/questions/{category}")
    public ResponseEntity<List<ScreeningQuestion>> getQuestions(@PathVariable String category) {
        return ResponseEntity.ok(questionService.getQuestionsByCategory(category));
    }

    @PostMapping("/start")
    public ResponseEntity<ScreeningSession> startSession(@RequestParam Long patientId, @RequestParam String category) {
        return ResponseEntity.ok(screeningService.startSession(patientId, category));
    }

    @PostMapping("/submit")
    public ResponseEntity<ScreeningSession> submitAnswers(@RequestBody ScreeningSubmissionRequest request) {
        List<ScreeningAnswer> answers = request.getAnswers().stream().map(ansReq -> {
            ScreeningAnswer answer = new ScreeningAnswer();
            ScreeningQuestion question = questionRepository.findById(ansReq.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));
            answer.setQuestion(question);
            answer.setAnswerValue(ansReq.getAnswerValue());
            answer.setRisk(ansReq.isRisk());
            return answer;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(screeningService.submitAnswers(request.getSessionId(), answers));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<ScreeningSession> getSession(@PathVariable Long sessionId) {
        return ResponseEntity.ok(screeningService.getSessionById(sessionId));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<ScreeningSession>> getAllSessions() {
        return ResponseEntity.ok(screeningService.getAllSessions());
    }

    @PostMapping("/save-chat")
    public ResponseEntity<ScreeningSession> saveChatSession(@RequestBody ChatSessionSaveRequest request) {
        ScreeningSession session = screeningService.saveChatSession(
                request.getUsername(),
                request.getTriageLevel(),
                request.getChatHistory(),
                request.getSummary(),
                request.getCategory()
        );
        return ResponseEntity.ok(session);
    }
}
