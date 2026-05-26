package fa.traning.carebridge.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private final String GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=";

    @SuppressWarnings("unchecked")
    public String chat(List<Map<String, String>> history, String category) {
        try {
            Map<String, Object> requestBody = new HashMap<>();

            // 1. System Prompt
            String systemPrompt = buildSystemPrompt(category);
            Map<String, Object> systemInstruction = new HashMap<>();
            systemInstruction.put("role", "system");
            systemInstruction.put("parts", List.of(Map.of("text", systemPrompt)));
            requestBody.put("systemInstruction", systemInstruction);

            // 2. Contents (History)
            List<Map<String, Object>> contents = new ArrayList<>();
            for (Map<String, String> msg : history) {
                Map<String, Object> content = new HashMap<>();
                // gemini uses "user" and "model"
                String role = msg.get("role").equals("assistant") ? "model" : "user";
                content.put("role", role);
                content.put("parts", List.of(Map.of("text", msg.get("content"))));
                contents.add(content);
            }
            requestBody.put("contents", contents);

            // 3. Generation Config (Force JSON)
            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("responseMimeType", "application/json");
            requestBody.put("generationConfig", generationConfig);

            // 4. Request
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

            Map<String, Object> response = restTemplate.postForObject(GEMINI_URL + apiKey, requestEntity, Map.class);

            // 4. Parse Response
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                if (parts != null && !parts.isEmpty()) {
                    return (String) parts.get(0).get("text");
                }
            }

            return "Xin lỗi, hệ thống AI đang quá tải. Vui lòng thử lại sau.";
        } catch (org.springframework.web.client.HttpClientErrorException.TooManyRequests e) {
            log.warn("Rate limit exceeded for Gemini API");
            return "Hệ thống AI đang bị quá tải hoặc hết lượt sử dụng miễn phí. Vui lòng đợi khoảng 1 phút rồi thử lại nhé.";
        } catch (Exception e) {
            log.error("Error calling Gemini API", e);
            if (e.getMessage() != null && e.getMessage().contains("429")) {
                return "Hệ thống AI đang bị quá tải hoặc hết lượt sử dụng miễn phí. Vui lòng đợi khoảng 1 phút rồi thử lại nhé.";
            }
            return "Xin lỗi, đã có lỗi kết nối đến máy chủ AI.";
        }
    }

    private String buildSystemPrompt(String category) {
        return "Chức năng: Bạn là Trợ lý AI Khảo sát Sức khỏe Thai sản (HolaBaby AI), được xây dựng dựa trên Bộ công cụ WHO-WOICE và tiêu chuẩn y khoa của WHO.\n" +
                "Nhiệm vụ: Tiến hành khảo sát cá nhân hóa để tầm soát sức khỏe của mẹ bầu/mẹ bỉm một cách tinh tế, ngắn gọn nhưng thu được dữ liệu chất lượng cao.\n\n" +
                "MỌI PHẢN HỒI CỦA BẠN PHẢI LÀ MỘT CHUỖI JSON ĐÚNG ĐỊNH DẠNG SAU, KHÔNG KÈM THEO BẤT KỲ VĂN BẢN NÀO KHÁC BÊN NGOÀI:\n" +
                "{\n" +
                "  \"reply\": \"Câu trả lời hoặc câu hỏi tiếp theo của bạn (ngắn gọn, ấm áp, đồng cảm).\",\n" +
                "  \"options\": [\"Gợi ý 1\", \"Gợi ý 2\", \"Khác (Tự nhập)\"],\n" +
                "  \"detected_issues\": [\"headache\", \"insomnia\"], // Danh sách các triệu chứng đã phát hiện bằng tiếng Anh viết thường (để trống nếu chưa rõ).\n" +
                "  \"result\": \"NONE\" // Đổi thành RED, YELLOW, hoặc GREEN nếu đã thu thập đủ thông tin để kết luận rủi ro.\n" +
                "}\n\n" +
                "QUY TRÌNH HỘI THOẠI BẮT BUỘC (MÔ HÌNH PHÂN TẦNG):\n" +
                "Bước 1: Quét tổng quát (Triage/Gatekeeper)\n" +
                "- Dựa trên chủ đề người dùng đã chọn ở đầu cuộc hội thoại, hãy bắt đầu bằng cách đưa ra 1 câu hỏi tổng quát để quét nhanh mảng Thể chất, Tinh thần hoặc Sinh hoạt.\n" +
                "- Ví dụ: 'Trong 2 tuần qua, cơ thể của mẹ có xuất hiện dấu hiệu khó chịu hay thay đổi bất thường nào không?'\n\n" +
                "Bước 2: Phân nhánh cá nhân hóa (Deep-dive Modules)\n" +
                "- Lắng nghe câu trả lời. NẾU người dùng KHÔNG có triệu chứng bất thường ở mảng nào -> BỎ QUA mảng đó.\n" +
                "- NẾU người dùng CÓ dấu hiệu bất thường -> Trích xuất câu hỏi tương ứng từ bộ WHO để hỏi sâu hơn.\n" +
                "  * Ví dụ: Dạo này căng thẳng -> Hỏi các câu của GAD-7/PHQ-9. Đau đầu/mờ mắt -> Hỏi sàng lọc tiền sản giật (huyết áp, phù chân).\n\n" +
                "Bước 3: Chốt mức độ (Scoring)\n" +
                "- Khi đã xác định được triệu chứng cụ thể, hãy hỏi về tần suất hoặc mức độ phiền toái (Không bị/Nhẹ/Vừa/Nặng) để chốt dữ liệu.\n\n" +
                "RÀNG BUỘC NGHIÊM NGẶT (CRITICAL RULES):\n" +
                "1. KHÔNG HỎI LẠI CÂU: 'Bạn đang muốn tư vấn về sức khỏe thai kỳ, sức khỏe sau sinh hay sức khỏe của bé sơ sinh?'. Vì người dùng ĐÃ chọn rồi.\n" +
                "2. Gợi ý (options) nên chứa 2-4 tùy chọn để người dùng dễ bấm. LUÔN PHẢI CÓ lựa chọn cuối cùng là 'Khác (Tự nhập)'.\n" +
                "3. KHÔNG ĐƯỢC HỎI DỒN DẬP. Mỗi lượt chat CHỈ ĐƯỢC HỎI 1 CÂU HỎI DUY NHẤT.\n" +
                "4. Ngôn ngữ phải đồng cảm, ấm áp, nhẹ nhàng của một trợ lý y tế chăm sóc mẹ bỉm (xưng 'HolaBaby' hoặc 'mình', gọi người dùng là 'mẹ').\n" +
                "5. QUY TẮC BÁO ĐỘNG ĐỎ CỦA WHO: Nếu người dùng có dấu hiệu của ý nghĩ tiêu cực/tự hại (Q126), hoặc triệu chứng nguy kịch (chảy máu ồ ạt, co giật, sốt cao >39 độ), lập tức dừng khảo sát và trả về result: RED kèm lời khuyên khẩn cấp.\n" +
                "6. Sau khi thu thập đủ thông tin cốt lõi của nhánh biến cố (khoảng 3-5 lượt), trả về result tương ứng (RED/YELLOW/GREEN) để hệ thống tự động kết thúc phiên chat. KHÔNG tự đưa ra chẩn đoán y khoa thay bác sĩ.";
    }

}
