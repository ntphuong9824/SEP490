# Sơ đồ Điều hướng Hệ thống (Screen Flow)

Dưới đây là sơ đồ chi tiết về luồng di chuyển giữa các màn hình (Screen Flow) trong toàn bộ ứng dụng CareBridge. Sơ đồ này bao gồm các luồng đã hoàn thành (Màu xanh / xám) và các luồng dự kiến cho Bác sĩ (Màu vàng đứt nét).

> [!TIP]
> **Cách đọc sơ đồ:**
> - Các hộp hình chữ nhật biểu thị một Trang (Screen).
> - Đường kẻ liền mạch (Solid line): Luồng di chuyển giữa các màn hình.
> - Đường đứt nét (Dashed line): Tính năng/Luồng đang trong kế hoạch xây dựng (Next Steps).
> - Khu vực được đóng khung thể hiện cấp độ phân quyền (Public, Patient, Doctor).

```mermaid
graph TD
    %% Public Area
    subgraph Public["🌐 Vùng Công Khai (Không cần đăng nhập)"]
        LP[Trang Chủ - Landing Page <br/> /]
        Login[Đăng nhập <br/> /login]
        Register[Đăng ký <br/> /register]
        
        %% Triage / Screening Flow
        SCategory[Chọn chủ đề sàng lọc <br/> /screening/category]
        SWizard[Trả lời câu hỏi <br/> /screening/wizard]
        SResult[Kết quả sàng lọc <br/> /screening/result/:id]
        
        %% Booking Flow
        CList[Danh sách Phòng khám <br/> /clinics]
        DList[Danh sách Bác sĩ <br/> /clinics/:id/doctors]
    end

    %% Routing logic from Landing
    LP -->|Nhấn Đăng nhập| Login
    LP -->|Nhấn Đăng ký| Register
    LP -->|Khám phá Sàng lọc| SCategory
    LP -->|Tìm Phòng khám| CList

    %% Flow Sàng lọc
    SCategory --> SWizard
    SWizard --> SResult
    SResult -.->|Gợi ý Đặt lịch| CList

    %% Flow Đặt lịch
    CList --> DList
    DList --> BPage(Đặt lịch khám <br/> /booking/:doctorId)

    %% Patient Auth Success
    Login -->|Quyền: PATIENT| PLayout

    %% Patient Portal
    subgraph PatientPortal["👥 Cổng Bệnh Nhân (Patient Portal)"]
        PLayout{{Khung Bệnh Nhân <br/> PatientLayout}}
        PDash[Tổng quan Thai kỳ <br/> /dashboard]
        PTracking[Theo dõi Chỉ số <br/> /tracking]
        PBaby[Nhật ký Chăm bé <br/> /baby-care]
        
        PLayout --> PDash
        PLayout --> PTracking
        PLayout --> PBaby
        PLayout -.-> PRecords[Hồ sơ Bệnh án <br/> /medical-records]
    end
    
    BPage -->|Yêu cầu Đăng nhập| Login
    PBaby -->|Cần tích hợp Layout| PLayout

    %% Doctor Portal (Future)
    Login -.->|Quyền: DOCTOR| DLayout
    
    subgraph DoctorPortal["⚕️ Cổng Bác Sĩ (Doctor Portal - Đang phát triển)"]
        DLayout{{Khung Bác Sĩ <br/> DoctorLayout}}
        DDash[Lịch làm việc <br/> /doctor/dashboard]
        DPatients[Quản lý Bệnh nhân <br/> /doctor/patients]
        DConsult[Nhập Bệnh án <br/> /doctor/records]
        
        DLayout -.-> DDash
        DLayout -.-> DPatients
        DLayout -.-> DConsult
    end
```

## Các luồng chính (User Journeys)

1. **Luồng Sàng lọc & Đặt lịch (Khách vãng lai):**
   `Trang chủ` ➔ `Làm bài Test đánh giá` ➔ `Nhận kết quả` ➔ `Hệ thống gợi ý bác sĩ` ➔ `Chọn Phòng khám` ➔ `Chọn Bác sĩ` ➔ `Yêu cầu Đăng nhập để Đặt lịch`.

2. **Luồng Theo dõi Sức khỏe (Mẹ Bầu/Bệnh nhân):**
   `Đăng nhập` ➔ `Trang Tổng quan (Dashboard)` ➔ `Nhập Chỉ số Cân nặng/Huyết áp (Tracking)` ➔ `Lưu vào Hồ sơ (Health Profile)`.

3. **Luồng Cổng Bác sĩ (Dự kiến):**
   `Đăng nhập (Tài khoản phòng khám cấp)` ➔ `Dashboard (Xem lịch khám hôm nay)` ➔ `Khám bệnh` ➔ `Ghi bệnh án & Đơn thuốc`.
