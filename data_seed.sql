-- =========================================================================
-- SCRIPT SEED DỮ LIỆU CHUYÊN SÂU CAREBRIDGE (AN TOÀN - CHỐNG XUNG ĐỘT KHÓA NGOẠI)
-- Hướng dẫn: Chạy toàn bộ script này để làm sạch DB dev và nạp dữ liệu chuẩn.
-- =========================================================================

-- 1. LÀM SẠCH TOÀN BỘ CƠ SỞ DỮ LIỆU & RESET ID VỀ 1
-- Sử dụng CASCADE để tự động gỡ các ràng buộc khóa ngoại khi xóa dữ liệu cũ.
TRUNCATE TABLE user_roles,
    triage_alerts,
    screening_answers,
    screening_sessions,
    screening_questions,
    vaccinations,
    appointments,
    health_metrics,
    health_profiles,
    baby_profiles,
    patients,
    doctors,
    clinics,
    users,
    roles RESTART IDENTITY CASCADE;

-- Tự động dọn dẹp các cột thừa ở bảng con để đồng bộ theo thiết kế Phương án 2
ALTER TABLE patients DROP COLUMN IF EXISTS full_name;
ALTER TABLE doctors DROP COLUMN IF EXISTS full_name;

-- 2. SEED DỮ LIỆU BẢNG ROLES
INSERT INTO
    roles (
        id,
        role_name,
        created_at,
        updated_at
    )
VALUES (
        1,
        'ADMIN',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        'MANAGER',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        'DOCTOR',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        4,
        'PATIENT',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 3. SEED DỮ LIỆU BẢNG CLINICS (PHÒNG KHÁM SẢN NHI)
INSERT INTO
    clinics (
        id,
        name,
        address,
        phone_number,
        specialization,
        created_at,
        updated_at
    )
VALUES (
        1,
        'Phòng khám Sản Nhi CareBridge Premium',
        '123 Cầu Giấy, Hà Nội',
        '02473008888',
        'Sản khoa và Nhi khoa tổng quát',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 4. SEED DỮ LIỆU BẢNG USERS (Mật khẩu đăng nhập mặc định: 123456)
-- Mật khẩu băm BCrypt: '123123'
INSERT INTO
    users (
        id,
        username,
        password,
        email,
        phone_number,
        full_name,
        created_at,
        updated_at
    )
VALUES (
        1,
        'manager',
        '123123',
        'manager@carebridge.vn',
        '0911222333',
        'Quản lý CareBridge',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        'doctor_ha',
        '123123',
        'nguyenhongha@carebridge.vn',
        '0922333444',
        'Nguyễn Hồng Hà',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        'doctor_lan',
        '123123',
        'tranthilan@carebridge.vn',
        '0933444555',
        'Trần Thị Lan',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        4,
        'patient_lan',
        '123123',
        'nguyenthilan@gmail.com',
        '0944555666',
        'Nguyễn Thị Lan',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        5,
        'patient_vy',
        '123123',
        'lemaivy@gmail.com',
        '0955666777',
        'Lê Mai Vy',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        6,
        'doctor_tam',
        '123123',
        'nguyentamly@carebridge.vn',
        '0966777888',
        'Nguyễn Tâm Lý',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 5. PHÂN QUYỀN TRONG BẢNG USER_ROLES
INSERT INTO
    user_roles (user_id, role_id)
VALUES (1, 2), -- manager -> MANAGER
    (2, 3), -- doctor_ha -> DOCTOR
    (3, 3), -- doctor_lan -> DOCTOR
    (4, 4), -- patient_lan -> PATIENT
    (5, 4), -- patient_vy -> PATIENT
    (6, 3);
-- doctor_tam -> DOCTOR

-- 6. SEED DỮ LIỆU BẢNG DOCTORS
INSERT INTO
    doctors (
        id,
        user_id,
        clinic_id,
        specialization,
        license_number,
        created_at,
        updated_at
    )
VALUES (
        1,
        2,
        1,
        'OBSTETRICIAN, PSYCHOLOGIST',
        'CCHN-000892',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        3,
        1,
        'PEDIATRICIAN',
        'CCHN-001245',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        6,
        1,
        'PSYCHOLOGIST',
        'CCHN-002341',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 7. SEED DỮ LIỆU BẢNG PATIENTS
INSERT INTO
    patients (
        id,
        user_id,
        date_of_birth,
        gender,
        address,
        doctor_id,
        psychologist_id,
        created_at,
        updated_at
    )
VALUES (
        1,
        4,
        '1996-08-15',
        'FEMALE',
        'Cầu Giấy, Hà Nội',
        1,
        NULL,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        5,
        '1998-04-20',
        'FEMALE',
        'Thanh Xuân, Hà Nội',
        NULL,
        3,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 8. SEED DỮ LIỆU BẢNG BABY_PROFILES
INSERT INTO
    baby_profiles (
        id,
        patient_id,
        baby_name,
        date_of_birth,
        gender,
        doctor_id,
        created_at,
        updated_at
    )
VALUES (
        1,
        2,
        'Lê Anh Minh (Bé Bin)',
        '2026-02-15',
        'MALE',
        2,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 9. SEED DỮ LIỆU HỒ SƠ SỨC KHỎE (HEALTH_PROFILES)
INSERT INTO
    health_profiles (
        id,
        patient_id,
        blood_type,
        allergies,
        chronic_diseases,
        created_at,
        updated_at
    )
VALUES (
        1,
        1,
        'O+',
        'Dị ứng hải sản vỏ cứng',
        'Đái tháo đường thai kỳ nhẹ',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        2,
        'A+',
        'Không phát hiện',
        'Không',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 10. SEED DỮ LIỆU CHỈ SỐ SỨC KHỎE (HEALTH_METRICS)
INSERT INTO
    health_metrics (
        id,
        patient_id,
        baby_profile_id,
        metric_type,
        value,
        unit,
        measured_at,
        created_at,
        updated_at
    )
VALUES
    -- Chỉ số của mẹ Lan
    (
        1,
        1,
        NULL,
        'BLOOD_PRESSURE_SYSTOLIC',
        120.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '3 days',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        1,
        NULL,
        'BLOOD_PRESSURE_DIASTOLIC',
        80.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '3 days',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        1,
        NULL,
        'BLOOD_PRESSURE_SYSTOLIC',
        125.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        4,
        1,
        NULL,
        'BLOOD_PRESSURE_DIASTOLIC',
        82.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        5,
        1,
        NULL,
        'BLOOD_PRESSURE_SYSTOLIC',
        135.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        6,
        1,
        NULL,
        'BLOOD_PRESSURE_DIASTOLIC',
        89.0,
        'mmHg',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    -- Chỉ số của bé Bin
    (
        7,
        NULL,
        1,
        'WEIGHT',
        3.2,
        'kg',
        '2026-02-15 08:00:00',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        8,
        NULL,
        1,
        'WEIGHT',
        4.5,
        'kg',
        '2026-03-15 09:00:00',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        9,
        NULL,
        1,
        'WEIGHT',
        5.8,
        'kg',
        '2026-04-15 09:00:00',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        10,
        NULL,
        1,
        'WEIGHT',
        6.7,
        'kg',
        '2026-05-15 10:00:00',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 11. SEED DỮ LIỆU CÁC LỊCH HẸN (APPOINTMENTS)
INSERT INTO
    appointments (
        id,
        patient_id,
        doctor_id,
        baby_profile_id,
        category,
        appointment_time,
        reason,
        status,
        created_at,
        updated_at
    )
VALUES (
        1,
        1,
        1,
        NULL,
        'PREGNANCY',
        CURRENT_TIMESTAMP + INTERVAL '1 day',
        'Khám thai định kỳ tuần thứ 24 & Đo dung nạp đường',
        'CONFIRMED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        2,
        2,
        1,
        'BABY',
        CURRENT_TIMESTAMP + INTERVAL '2 days',
        'Bé ho nhẹ và sổ mũi 2 ngày nay',
        'CONFIRMED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        2,
        3,
        NULL,
        'PSYCHOLOGY',
        CURRENT_TIMESTAMP + INTERVAL '3 days',
        'Tư vấn tâm lý giảm trầm cảm sau sinh cho mẹ bỉm',
        'CONFIRMED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 12. SEED DỮ LIỆU TIÊM CHỦNG (VACCINATIONS)
INSERT INTO
    vaccinations (
        id,
        baby_profile_id,
        vaccine_name,
        scheduled_date,
        actual_date,
        status,
        created_at,
        updated_at
    )
VALUES (
        1,
        1,
        'Lao (BCG)',
        '2026-02-16',
        '2026-02-16',
        'COMPLETED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        1,
        'Viêm gan B (VGB) mũi 1',
        '2026-02-16',
        '2026-02-16',
        'COMPLETED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        3,
        1,
        'Bạch hầu, ho gà, uốn ván, bại liệt (6-trong-1) Mũi 1',
        '2026-04-15',
        '2026-04-17',
        'COMPLETED',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        4,
        1,
        'Bạch hầu, ho gà, uốn ván, bại liệt (6-trong-1) Mũi 2',
        '2026-05-15',
        NULL,
        'OVERDUE',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 13. SEED DỮ LIỆU SÀNG LỌC AI (SCREENING SESSIONS)
INSERT INTO
    screening_sessions (
        id,
        patient_id,
        triage_level,
        chat_history,
        summary,
        created_at,
        updated_at
    )
VALUES (
        1,
        1,
        'YELLOW',
        '[{"role": "user", "content": "Tôi bị nhức đầu và hơi sưng phù chân vào chiều tối"}, {"role": "model", "content": "Triệu chứng phù chân và nhức đầu ở tuần 24 thai kỳ có thể là dấu hiệu tăng huyết áp thai kỳ. Bạn cần kiểm tra huyết áp tại nhà."}]',
        'Thai phụ tuần 24 xuất hiện nhức đầu, phù chân nhẹ về chiều tối. Chỉ số tự đo huyết áp có xu hướng tăng tiệm cận giới hạn cao.',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- 14. SEED DỮ LIỆU CẢNH BÁO Y TẾ (TRIAGE ALERTS)
INSERT INTO
    triage_alerts (
        id,
        session_id,
        alert_type,
        action_guidance,
        is_resolved,
        created_at,
        updated_at
    )
VALUES (
        1,
        1,
        'HIGH_BLOOD_PRESSURE_RISK',
        'Thai phụ có dấu hiệu tiền sản giật nhẹ. Đã hướng dẫn tự đo huyết áp mỗi 4 tiếng, nghỉ ngơi nghiêng trái và liên hệ đặt lịch khám với Bác sĩ sản khoa sớm nhất.',
        false,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

-- =========================================================================
-- 15. TỰ ĐỘNG ĐỒNG BỘ HÓA SEQUENCES (IDENTITY) SAU KHI SEED DỮ LIỆU
-- =========================================================================
SELECT setval(
        pg_get_serial_sequence('users', 'id'), coalesce(max(id), 1)
    )
FROM users;

SELECT setval(
        pg_get_serial_sequence('patients', 'id'), coalesce(max(id), 1)
    )
FROM patients;

SELECT setval(
        pg_get_serial_sequence('roles', 'id'), coalesce(max(id), 1)
    )
FROM roles;

SELECT setval(
        pg_get_serial_sequence('doctors', 'id'), coalesce(max(id), 1)
    )
FROM doctors;

SELECT setval(
        pg_get_serial_sequence('clinics', 'id'), coalesce(max(id), 1)
    )
FROM clinics;

SELECT setval(
        pg_get_serial_sequence('baby_profiles', 'id'), coalesce(max(id), 1)
    )
FROM baby_profiles;

SELECT setval(
        pg_get_serial_sequence('health_profiles', 'id'), coalesce(max(id), 1)
    )
FROM health_profiles;

SELECT setval(
        pg_get_serial_sequence('health_metrics', 'id'), coalesce(max(id), 1)
    )
FROM health_metrics;

SELECT setval(
        pg_get_serial_sequence('appointments', 'id'), coalesce(max(id), 1)
    )
FROM appointments;

SELECT setval(
        pg_get_serial_sequence('vaccinations', 'id'), coalesce(max(id), 1)
    )
FROM vaccinations;

SELECT setval(
        pg_get_serial_sequence('screening_sessions', 'id'), coalesce(max(id), 1)
    )
FROM screening_sessions;

SELECT setval(
        pg_get_serial_sequence('triage_alerts', 'id'), coalesce(max(id), 1)
    )
FROM triage_alerts;