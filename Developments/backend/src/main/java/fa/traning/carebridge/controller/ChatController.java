package fa.traning.carebridge.controller;

import fa.traning.carebridge.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/screening")
@RequiredArgsConstructor
public class ChatController {

    private final AiService aiService;

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody ChatRequest request) {
        String reply = aiService.chat(request.getHistory(), request.getCategory());
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}

class ChatRequest {
    private String category;
    private List<Map<String, String>> history;

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public List<Map<String, String>> getHistory() {
        return history;
    }

    public void setHistory(List<Map<String, String>> history) {
        this.history = history;
    }
}
