package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.*;
import fa.traning.carebridge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScreeningService {
    private final ScreeningSessionRepository sessionRepository;
    private final ScreeningAnswerRepository answerRepository;
    private final TriageAlertRepository alertRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    @Transactional
    public ScreeningSession saveChatSession(String username, String triageLevel, String chatHistory, String summary, String category) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Patient patient = patientRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        ScreeningSession session = new ScreeningSession();
        session.setPatient(patient);
        try {
            session.setTriageLevel(ScreeningSession.TriageLevel.valueOf(triageLevel));
        } catch (Exception e) {
            session.setTriageLevel(ScreeningSession.TriageLevel.GREEN);
        }
        session.setChatHistory(chatHistory);
        session.setSummary(summary);
        session.setCategory(category);
        
        return sessionRepository.save(session);
    }

    @Transactional
    public ScreeningSession startSession(Long patientId, String category) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        ScreeningSession session = new ScreeningSession();
        session.setPatient(patient);
        session.setCategory(category);
        // Triage level will be determined after answers are submitted
        return sessionRepository.save(session);
    }

    @Transactional
    public ScreeningSession submitAnswers(Long sessionId, List<ScreeningAnswer> answers) {
        ScreeningSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        // Save all answers
        for (ScreeningAnswer answer : answers) {
            answer.setSession(session);
            answerRepository.save(answer);
        }

        // Logic Triage: Xanh/Vàng/Đỏ
        long riskCount = answers.stream().filter(ScreeningAnswer::isRisk).count();
        ScreeningSession.TriageLevel level = determineTriageLevel(riskCount);
        session.setTriageLevel(level);

        // Create Alert if not Green
        if (level != ScreeningSession.TriageLevel.GREEN) {
            createTriageAlert(session, level);
        }

        return sessionRepository.save(session);
    }

    public ScreeningSession getSessionById(Long sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
    }

    public List<ScreeningSession> getAllSessions() {
        return sessionRepository.findAll();
    }

    private ScreeningSession.TriageLevel determineTriageLevel(long riskCount) {
        if (riskCount == 0) return ScreeningSession.TriageLevel.GREEN;
        if (riskCount <= 2) return ScreeningSession.TriageLevel.YELLOW;
        return ScreeningSession.TriageLevel.RED;
    }

    private void createTriageAlert(ScreeningSession session, ScreeningSession.TriageLevel level) {
        TriageAlert alert = new TriageAlert();
        alert.setSession(session);

        if (level == ScreeningSession.TriageLevel.RED) {
            alert.setAlertType("CRITICAL");
            alert.setActionGuidance("Vui lòng đến bệnh viện ngay lập tức hoặc gọi cấp cứu 115.");
        } else {
            alert.setAlertType("WARNING");
            alert.setActionGuidance("Bạn có một số dấu hiệu rủi ro. Vui lòng đặt lịch hẹn với bác sĩ để kiểm tra chi tiết.");
        }
        alertRepository.save(alert);
    }
}
