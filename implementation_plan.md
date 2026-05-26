# Triển khai Ưu tiên 1: Cổng Bệnh Nhân (Patient Portal)

Mục tiêu của giai đoạn này là xây dựng trải nghiệm cốt lõi cho bệnh nhân (đặc biệt là mẹ bầu) với giao diện Dashboard theo dõi giai đoạn chăm sóc và tính năng nhập liệu/theo dõi các chỉ số sức khỏe tại nhà.

## Các nội dung cần người dùng đánh giá

> [!IMPORTANT]
> **Thư viện bên thứ ba:** Mình sẽ cài đặt thêm thư viện `lucide-react` (để dùng các icon đẹp mắt) và `recharts` (để vẽ biểu đồ sức khỏe). Bạn có đồng ý với việc thêm các thư viện này vào dự án Frontend không?

> [!WARNING]
> **Về phía Backend:** Hiện tại bảng `HealthMetric` trong Database chỉ đang liên kết với `BabyProfile`. Để làm chức năng Health Tracking cho mẹ bầu, sau này ta sẽ cần sửa lại Database (thêm liên kết tới `HealthProfile` hoặc `Patient`). Tuy nhiên, trong bước này, mình đề xuất **xây dựng giao diện Frontend trước với dữ liệu mẫu (mock data)** để bạn hình dung được luồng thao tác. Bạn có đồng ý với hướng tiếp cận Front-end trước này không?

## Kế hoạch thay đổi chi tiết

### Cài đặt thư viện
- Chạy lệnh `npm install lucide-react recharts` trong thư mục `frontend`.

### Cập nhật Frontend

#### [NEW] `frontend/src/components/PatientLayout.tsx`
Tạo một Layout dùng chung cho Cổng bệnh nhân, bao gồm thanh điều hướng (Sidebar hoặc Bottom Navigation trên mobile) để chuyển đổi dễ dàng giữa: Dashboard, Theo dõi sức khỏe, Lịch hẹn, Sàng lọc.

#### [NEW] `frontend/src/pages/PatientDashboard.tsx`
- **Giao diện:** Hiển thị lời chào, trạng thái/giai đoạn hiện tại (VD: "Tuần thứ 20 - Quý 2 Thai kỳ").
- **Checklist giai đoạn:** Danh sách các việc cần làm (Khám thai, tiêm uốn ván, bổ sung sắt...).
- **Quick Links:** Nút bấm nhanh để truy cập vào mục Đặt lịch, Nhật ký bé, Đánh giá rủi ro.

#### [NEW] `frontend/src/pages/HealthTracking.tsx`
- **Form nhập liệu:** Cho phép mẹ bầu nhập nhanh Huyết áp (Tâm thu/Tâm trương), Cân nặng, Đường huyết, và Cử động thai nhi.
- **Biểu đồ (Recharts):** Hiển thị các điểm dữ liệu lịch sử dưới dạng biểu đồ đường (Line chart) để mẹ dễ dàng theo dõi xu hướng. (Tạm thời sử dụng dữ liệu Mock array).

#### [MODIFY] `frontend/src/App.tsx`
- Bọc các route của Cổng bệnh nhân bằng `PatientLayout`.
- Thêm route `/dashboard` và `/tracking`.

## Kế hoạch Kiểm thử (Verification Plan)

### Kiểm thử thủ công (Manual Verification)
1. Chạy `npm run dev` để khởi động Frontend.
2. Truy cập `/dashboard` để xem giao diện tổng quan, kiểm tra tính responsive trên màn hình mobile.
3. Chuyển sang `/tracking`, thử nhập một chỉ số mới và kiểm tra xem biểu đồ có tự động cập nhật với dữ liệu mới thêm vào không.
4. Điều hướng qua lại giữa các trang sử dụng Layout mới.

---
**Vui lòng phản hồi "Đồng ý" hoặc cho mình biết nếu bạn muốn điều chỉnh phần nào trong kế hoạch trên.**
