import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Circle, 
  Activity, 
  Calendar, 
  Baby, 
  ArrowRight, 
  AlertCircle, 
  Loader2, 
  Heart,
  ChevronRight,
  ClipboardList,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const PatientDashboard = () => {
  const { username } = useAuth();
  const [patient, setPatient] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  
  // Tabs for main content panel
  const [activeTab, setActiveTab] = useState<'checklist' | 'history'>('checklist');

  // Onboarding Wizard states
  const [showWizard, setShowWizard] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [maternalStatus, setMaternalStatus] = useState<'PREGNANT' | 'GIVEN_BIRTH' | null>(null);
  const [pregnancyWeeks, setPregnancyWeeks] = useState(12);
  
  // Baby Profile inputs (if maternalStatus === 'GIVEN_BIRTH')
  const [babyName, setBabyName] = useState('');
  const [babyBirthdate, setBabyBirthdate] = useState(new Date().toISOString().slice(0, 10));
  const [babyGender, setBabyGender] = useState('MALE');
  const [isSubmittingWizard, setIsSubmittingWizard] = useState(false);

  const fetchPatientData = async () => {
    if (!username) return;
    try {
      setIsLoading(true);
      const res = await api.get(`/patients/user/${username}`);
      const patientData = res.data;
      setPatient(patientData);

      // Check if maternal status is not set yet, then show wizard
      if (!patientData.maternalStatus) {
        setShowWizard(true);
      } else {
        setShowWizard(false);
      }

      // Fetch appointments history
      const appRes = await api.get(`/appointments/patient/${patientData.id}`);
      // Sort appointments: latest first
      const sortedAppointments = [...appRes.data].sort((a, b) => 
        new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
      );
      setAppointments(sortedAppointments);
    } catch (err) {
      console.error("Lỗi khi tải thông tin mẹ bầu:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePatientConfirm = async (appointmentId: number) => {
    try {
      setActionLoadingId(appointmentId);
      await api.patch(`/appointments/${appointmentId}/patient-confirm`);
      alert("Mẹ đã xác nhận hoàn thành khám thành công!");
      await fetchPatientData();
    } catch (err) {
      console.error("Lỗi khi mẹ xác nhận hoàn thành khám:", err);
      alert("Không thể xác nhận hoàn thành khám. Vui lòng thử lại!");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handlePatientCancel = async (appointmentId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy lịch hẹn khám này không?")) return;
    try {
      setActionLoadingId(appointmentId);
      await api.patch(`/appointments/${appointmentId}/patient-cancel`);
      alert("Đã hủy lịch hẹn khám thành công!");
      await fetchPatientData();
    } catch (err) {
      console.error("Lỗi khi hủy lịch hẹn:", err);
      alert("Không thể hủy lịch khám. Vui lòng thử lại!");
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    fetchPatientData();
  }, [username]);

  // Submit Onboarding Wizard
  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;

    try {
      setIsSubmittingWizard(true);

      if (maternalStatus === 'PREGNANT') {
        // Save pregnancy details to patient
        await api.put(`/patients/${patient.id}/onboarding`, null, {
          params: {
            maternalStatus: 'PREGNANT',
            pregnancyWeeks: pregnancyWeeks
          }
        });
      } else if (maternalStatus === 'GIVEN_BIRTH') {
        // Save given birth status
        await api.put(`/patients/${patient.id}/onboarding`, null, {
          params: {
            maternalStatus: 'GIVEN_BIRTH',
            pregnancyWeeks: null
          }
        });

        // Register Baby Profile automatically
        if (babyName.trim()) {
          const babyPayload = {
            patient: { id: patient.id },
            babyName: babyName.trim(),
            dateOfBirth: babyBirthdate,
            gender: babyGender
          };
          await api.post('/baby-care/profile', babyPayload);
        }
      }

      // Refresh data
      await fetchPatientData();
      setShowWizard(false);
    } catch (err) {
      console.error("Error saving onboarding details", err);
      alert("Có lỗi xảy ra khi lưu khảo sát ban đầu. Vui lòng thử lại!");
    } finally {
      setIsSubmittingWizard(false);
    }
  };

  // Trimester & checklist helper
  const getTrimesterText = (weeks: number) => {
    if (weeks <= 13) return 'Tam cá nguyệt thứ 1 🌸';
    if (weeks <= 27) return 'Tam cá nguyệt thứ 2 🌸';
    return 'Tam cá nguyệt thứ 3 🌸';
  };

  const getPregnancyWeekRangeText = (weeks: number) => {
    if (weeks <= 4) return '1 - 4';
    if (weeks <= 8) return '5 - 8';
    if (weeks <= 13) return '9 - 13';
    if (weeks <= 17) return '14 - 17';
    if (weeks <= 22) return '18 - 22';
    if (weeks <= 27) return '23 - 27';
    if (weeks <= 32) return '28 - 32';
    if (weeks <= 35) return '33 - 35';
    return '36 - 40';
  };

  // Mock checklist based on pregnancy weeks or baby care tasks
  // Mock checklist based on pregnancy weeks or baby care tasks
  const getChecklist = () => {
    if (patient?.maternalStatus === 'PREGNANT') {
      const weeks = patient.pregnancyWeeks || 12;
      if (weeks <= 4) {
        return [
          { id: 1, title: 'Bổ sung Acid Folic hàng ngày (tối thiểu 400 mcg) ngăn dị tật ống thần kinh', isCompleted: true },
          { id: 2, title: 'Thử thai bằng que thử hoặc xét nghiệm máu Beta-hCG khi trễ kinh từ 3 - 5 ngày', isCompleted: false },
          { id: 3, title: 'Loại bỏ hoàn toàn rượu bia, thuốc lá, chất kích thích; hạn chế caffeine', isCompleted: false },
          { id: 4, title: 'Thiết lập chế độ ăn chín uống sôi, đảm bảo vệ sinh an toàn thực phẩm', isCompleted: false },
        ];
      } else if (weeks <= 8) {
        return [
          { id: 1, title: 'Đặt lịch khám thai lần đầu tiên để xác nhận thai vào tổ, đo tim thai và tính tuổi thai', isCompleted: false },
          { id: 2, title: 'Làm xét nghiệm chỉ số BMI ban đầu để lên lộ trình tăng cân lành mạnh', isCompleted: false },
          { id: 3, title: 'Chia nhỏ bữa ăn trong ngày nếu bắt đầu xuất hiện các triệu chứng nghén', isCompleted: false },
          { id: 4, title: 'Tham khảo ý kiến bác sĩ phụ trách trước khi uống bất kỳ loại thuốc điều trị nào', isCompleted: false },
        ];
      } else if (weeks <= 13) {
        return [
          { id: 1, title: 'Siêu âm đo độ mờ da gáy (NT) sàng lọc hội chứng Down (mốc quan trọng 11-13 tuần)', isCompleted: false },
          { id: 2, title: 'Thực hiện sàng lọc trước sinh Double Test hoặc xét nghiệm sàng lọc không xâm lấn NIPT', isCompleted: false },
          { id: 3, title: 'Làm bộ xét nghiệm máu & nước tiểu cơ bản (nhóm máu, HIV, Viêm gan B, đường huyết)', isCompleted: false },
          { id: 4, title: 'Đăng ký tham gia lớp học tiền sản trực tuyến về dinh dưỡng đầu thai kỳ', isCompleted: false },
        ];
      } else if (weeks <= 17) {
        return [
          { id: 1, title: 'Bắt đầu bổ sung thêm viên Sắt (Iron) và Canxi theo liều lượng chỉ định của bác sĩ', isCompleted: false },
          { id: 2, title: 'Thực hiện xét nghiệm Triple Test (nếu chưa làm NIPT ở tam cá nguyệt trước)', isCompleted: false },
          { id: 3, title: 'Thiết lập thói quen tập thể dục nhẹ nhàng (đi bộ 20-30 phút, Yoga bầu)', isCompleted: false },
          { id: 4, title: 'Thoa kem hoặc tinh dầu tự nhiên phòng ngừa rạn da ở vùng bụng, đùi và ngực', isCompleted: false },
        ];
      } else if (weeks <= 22) {
        return [
          { id: 1, title: 'Siêu âm hình thái học 4D (mốc quan trọng tuần 20 - 22) kiểm tra chi tiết cấu trúc các cơ quan', isCompleted: false },
          { id: 2, title: 'Lắng nghe và ghi chép cử động đầu tiên của bé (thai máy)', isCompleted: false },
          { id: 3, title: 'Tiêm vắc xin uốn ván (mũi 1 hoặc nhắc lại tùy theo tiền sử sinh nở)', isCompleted: false },
          { id: 4, title: 'Tập thói quen nằm nghiêng về bên trái khi ngủ giúp lưu thông máu tốt nhất cho thai nhi', isCompleted: false },
        ];
      } else if (weeks <= 27) {
        return [
          { id: 1, title: 'Thực hiện nghiệm pháp dung nạp glucose đường huyết (mốc quan trọng tuần 24 - 28) tầm soát tiểu đường thai kỳ', isCompleted: false },
          { id: 2, title: 'Xét nghiệm tổng phân tích nước tiểu tầm soát protein (ngừa nguy cơ tiền sản giật)', isCompleted: false },
          { id: 3, title: 'Bắt đầu thai giáo bằng âm thanh: Đọc sách, bật nhạc nhẹ, trò chuyện cùng bé', isCompleted: false },
          { id: 4, title: 'Bổ sung thực phẩm giàu chất xơ và uống đủ 2.5 lít nước mỗi ngày để ngừa táo bón', isCompleted: false },
        ];
      } else if (weeks <= 32) {
        return [
          { id: 1, title: 'Siêu âm theo dõi (mốc quan trọng tuần 30 - 32) đánh giá bánh nhau, ối và sự tăng trưởng của bé', isCompleted: false },
          { id: 2, title: 'Tăng cường bổ sung DHA hỗ trợ phát triển hoàn thiện tế bào não bộ và thị giác của bé', isCompleted: false },
          { id: 3, title: 'Tiêm vắc xin uốn ván mũi 2 (tối thiểu trước ngày dự sinh 1 tháng)', isCompleted: false },
          { id: 4, title: 'Đếm cử động thai hàng ngày (đếm ít nhất 3 lần sau ăn, mỗi lần đạt từ 4 cử động trở lên)', isCompleted: false },
        ];
      } else if (weeks <= 35) {
        return [
          { id: 1, title: 'Chuẩn bị đầy đủ giỏ đồ đi sinh (giấy tờ cá nhân, tã sữa, quần áo sơ sinh cho mẹ & bé)', isCompleted: false },
          { id: 2, title: 'Lựa chọn bệnh viện sinh dự kiến và tìm hiểu kỹ quy trình làm hồ sơ sinh', isCompleted: false },
          { id: 3, title: 'Bàn giao công việc tại cơ quan, lên kế hoạch chính thức nghỉ thai sản', isCompleted: false },
          { id: 4, title: 'Tập các bài tập thở hỗ trợ sinh thường và bài tập cơ sàn chậu (Kegel)', isCompleted: false },
        ];
      } else {
        return [
          { id: 1, title: 'Duy trì khám thai định kỳ 1 tuần / 1 lần từ tuần 36 trở đi', isCompleted: false },
          { id: 2, title: 'Làm xét nghiệm liên cầu khuẩn nhóm B (GBS) phòng ngừa nhiễm trùng cho bé khi sinh thường', isCompleted: false },
          { id: 3, title: 'Đo biểu đồ tim thai & cơn co tử cung (Monitor sản khoa) để đánh giá sức khỏe thai nhi', isCompleted: false },
          { id: 4, title: 'Lắng nghe chặt chẽ các dấu hiệu chuyển dạ: Cơn co tử cung dồn dập, rỉ ối hoặc ra máu báo', isCompleted: false },
        ];
      }
    }
    
    // Default or baby care checklist matching monthly catalog milestones
    return [
      { id: 1, title: 'Đưa bé đi tiêm phòng vắc xin Viêm gan B & Lao (BCG) trong tháng đầu tiên sau sinh', isCompleted: true },
      { id: 2, title: 'Đưa bé đi uống vắc xin phòng tiêu chảy do Rota virus và tiêm vắc xin 6 trong 1 (mốc 2-4 tháng)', isCompleted: false },
      { id: 3, title: 'Bắt đầu tập ăn dặm khoa học từ tròn 6 tháng tuổi và hoàn thành mũi tiêm nhắc lại', isCompleted: false },
      { id: 4, title: 'Tiêm vắc xin Sởi (mốc 9 tháng), tăng độ thô cháo dặm và tập đi chập chững (mốc 9-12 tháng)', isCompleted: false },
    ];
  };

  const currentChecklist = getChecklist();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4 animate-pulse">
        <Loader2 className="w-12 h-12 text-pink-500 animate-spin" />
        <p className="text-slate-500 font-semibold">Đang chuẩn bị trang cá nhân CareBridge...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto p-4">
      
      {/* Onboarding Wizard Dialog */}
      {showWizard && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in scale-in duration-300">
            {/* Wizard Header */}
            <div className="p-6 border-b border-slate-50 text-center bg-gradient-to-r from-pink-500 to-rose-500 text-white relative">
              <Sparkles className="w-8 h-8 text-pink-100 mx-auto mb-2" />
              <h3 className="text-xl font-bold font-display">Chào mừng đến với CareBridge!</h3>
              <p className="text-xs text-pink-100 mt-1">Để hỗ trợ tốt nhất, vui lòng trả lời một số câu hỏi ngắn dưới đây.</p>
            </div>

            {/* Wizard Form */}
            <form onSubmit={handleOnboardingSubmit} className="p-8 space-y-6">
              
              {onboardingStep === 1 && (
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-600 text-center mb-4">Trạng thái hiện tại của mẹ là gì?</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setMaternalStatus('PREGNANT')}
                      className={`p-6 rounded-2xl border-2 text-center transition-all flex flex-col items-center space-y-3 ${
                        maternalStatus === 'PREGNANT'
                          ? 'bg-pink-50 border-pink-500 text-pink-700 shadow-md scale-[1.02]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-4xl">🤰</span>
                      <span className="font-bold text-sm">Đang trong thai kỳ</span>
                      <span className="text-[10px] opacity-75">Tôi đang mang thai và chuẩn bị đón bé chào đời</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMaternalStatus('GIVEN_BIRTH')}
                      className={`p-6 rounded-2xl border-2 text-center transition-all flex flex-col items-center space-y-3 ${
                        maternalStatus === 'GIVEN_BIRTH'
                          ? 'bg-pink-50 border-pink-500 text-pink-700 shadow-md scale-[1.02]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-4xl">👶</span>
                      <span className="font-bold text-sm">Đã sinh em bé</span>
                      <span className="text-[10px] opacity-75">Tôi đã sinh bé sơ sinh và cần nhật ký theo dõi chăm con</span>
                    </button>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      disabled={!maternalStatus}
                      onClick={() => setOnboardingStep(2)}
                      className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-2xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md shadow-pink-600/15"
                    >
                      <span>Tiếp theo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {onboardingStep === 2 && maternalStatus === 'PREGNANT' && (
                <div className="space-y-4 animate-in slide-in-from-right-5 duration-200">
                  <div className="text-center space-y-2">
                    <span className="text-4xl">🤰</span>
                    <label className="block text-sm font-bold text-slate-700">Tuần thai hiện tại của bạn?</label>
                    <p className="text-xs text-slate-400">Giúp hệ thống đồng bộ hóa checklist nhiệm vụ y khoa tương ứng.</p>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <div className="text-center font-bold text-3xl text-pink-600 mb-4">
                      {pregnancyWeeks} <span className="text-sm font-semibold text-slate-500">tuần</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="42"
                      value={pregnancyWeeks}
                      onChange={(e) => setPregnancyWeeks(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-2">
                      <span>Tuần 1</span>
                      <span>Tuần 20</span>
                      <span>Tuần 42</span>
                    </div>
                  </div>

                  <div className="pt-4 flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(1)}
                      className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 transition-all"
                    >
                      Quay lại
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingWizard}
                      className="flex-1 py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-2xl transition-all shadow-md shadow-pink-600/15 flex items-center justify-center"
                    >
                      {isSubmittingWizard ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : 'Hoàn thành Khảo sát'}
                    </button>
                  </div>
                </div>
              )}

              {onboardingStep === 2 && maternalStatus === 'GIVEN_BIRTH' && (
                <div className="space-y-4 animate-in slide-in-from-right-5 duration-200">
                  <div className="text-center space-y-2">
                    <span className="text-4xl">👶</span>
                    <label className="block text-sm font-bold text-slate-700">Tạo hồ sơ em bé của mẹ</label>
                    <p className="text-xs text-slate-400">Thiết lập nhanh nhật ký chăm sóc bé sơ sinh.</p>
                  </div>

                  <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tên của bé</label>
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Anh Minh, Bé Bin..."
                        value={babyName}
                        onChange={(e) => setBabyName(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-pink-500 transition-all font-semibold"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ngày sinh</label>
                        <input
                          type="date"
                          required
                          value={babyBirthdate}
                          onChange={(e) => setBabyBirthdate(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-pink-500 transition-all font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Giới tính</label>
                        <select
                          value={babyGender}
                          onChange={(e) => setBabyGender(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-pink-500 transition-all font-semibold"
                        >
                          <option value="MALE">Bé Trai 👦</option>
                          <option value="FEMALE">Bé Gái 👧</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(1)}
                      className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 transition-all"
                    >
                      Quay lại
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingWizard}
                      className="flex-1 py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-2xl transition-all shadow-md shadow-pink-600/15 flex items-center justify-center"
                    >
                      {isSubmittingWizard ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : 'Hoàn thành Khảo sát'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-pink-500 via-pink-600 to-rose-500 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white rounded-full blur-3xl translate-x-1/4 -translate-y-1/4"></div>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3">
            <h2 className="text-4xl font-extrabold tracking-tight font-display">
              Chào mẹ, {patient?.fullName || "mẹ bầu"}! 💖
            </h2>
            <p className="text-pink-100 text-lg">Hôm nay là một ngày tuyệt vời trên hành trình CareBridge.</p>
            
            {patient?.maternalStatus === 'PREGNANT' ? (
              <div className="inline-flex items-center space-x-3 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-sm text-sm">
                <span className="font-bold text-white text-base">Thai kỳ: Tuần {patient.pregnancyWeeks}</span>
                <span className="opacity-50 text-white">|</span>
                <span className="font-medium text-pink-50">{getTrimesterText(patient.pregnancyWeeks)}</span>
              </div>
            ) : patient?.maternalStatus === 'GIVEN_BIRTH' ? (
              <div className="inline-flex items-center space-x-3 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-sm text-sm">
                <span className="font-bold text-white text-base">Đã sinh em bé 🎉</span>
                <span className="opacity-50 text-white">|</span>
                <span className="font-medium text-pink-50">Đồng hành nuôi con sơ sinh 👶</span>
              </div>
            ) : (
              <div className="inline-flex items-center space-x-3 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-sm text-sm">
                <span className="font-bold text-white">Chưa bắt đầu khảo sát</span>
              </div>
            )}
          </div>
          
          <div className="bg-white/15 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-sm font-medium text-pink-50 flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-pink-200" />
            <div>
              <span className="block opacity-75">Tài khoản kết nối</span>
              <span className="block font-bold mt-0.5">{patient?.user?.email || "Chưa đồng bộ email"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Alerts/Info */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 flex items-start space-x-4 text-amber-800 shadow-sm">
        <div className="p-2.5 bg-amber-100 rounded-xl text-amber-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
        </div>
        <div>
          <h4 className="font-bold text-base">Nhắc nhở y khoa tuần này</h4>
          <p className="text-sm mt-1 leading-relaxed">
            {patient?.maternalStatus === 'PREGNANT' 
              ? `Với tuần thai thứ ${patient.pregnancyWeeks}, hãy duy trì chế độ dinh dưỡng đầy đủ sắt và canxi. Nhớ lịch khám thai siêu âm định kỳ theo chỉ định của bác sĩ tại phòng khám nhé!`
              : `Bé sơ sinh cần được theo dõi cân nặng thường xuyên. Đừng quên truy cập Nhật ký bé để lưu các chỉ số phát triển chiều cao, vòng đầu và lịch tiêm chủng mũi kế tiếp.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left main panel: Tabbed view for Checklist & Checkup History */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between min-h-[480px]">
          <div>
            {/* Tab Headers */}
            <div className="flex border-b border-slate-100 mb-6 gap-2">
              <button
                onClick={() => setActiveTab('checklist')}
                className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
                  activeTab === 'checklist'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>
                  {patient?.maternalStatus === 'PREGNANT'
                    ? `Nhiệm vụ tuần ${getPregnancyWeekRangeText(patient.pregnancyWeeks || 12)}`
                    : 'Nhiệm vụ sơ sinh'
                  }
                </span>
              </button>
              
              <button
                onClick={() => setActiveTab('history')}
                className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
                  activeTab === 'history'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Lịch sử khám thai 📅</span>
              </button>
            </div>
            
            {/* Tab Content 1: Checklist */}
            {activeTab === 'checklist' && (
              <div className="space-y-3 animate-in fade-in duration-300">
                {currentChecklist.map((task) => (
                  <div 
                    key={task.id} 
                    className={`flex items-center space-x-3 p-4 rounded-xl border border-slate-50 transition-all ${
                      task.isCompleted 
                        ? 'bg-slate-50/70 border-slate-100' 
                        : 'bg-white border-slate-100 hover:border-pink-200 hover:shadow-sm cursor-pointer'
                    }`}
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
                    )}
                    <span className={`text-sm ${task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700 font-semibold'}`}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Tab Content 2: Checkup/Appointment History */}
            {activeTab === 'history' && (
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1 animate-in fade-in duration-300">
                {appointments.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 border border-dashed rounded-2xl">
                    <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                    <p className="text-sm font-semibold">Chưa có lịch sử khám thai</p>
                    <p className="text-xs text-slate-400 mt-1">Lịch khám của mẹ sẽ hiển thị tại đây khi đặt lịch thành công.</p>
                  </div>
                ) : (
                  appointments.map((app) => (
                    <div 
                      key={app.id} 
                      className="p-5 border border-slate-100 rounded-2xl bg-slate-50/40 hover:bg-slate-50 transition-all duration-200 flex flex-col gap-4"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-sm">
                              Khám chuyên khoa: {app.category === 'BABY' ? 'Bé sơ sinh 👶' : app.category === 'PSYCHOLOGY' ? 'Tâm lý 🧠' : 'Thai sản 🤰'}
                            </span>
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase border ${
                              app.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                              app.status === 'CANCELLED' ? 'bg-rose-50 text-rose-600 border-rose-200' :
                              app.status === 'CONFIRMED' || app.status === 'SCHEDULED' ? 'bg-teal-50 text-teal-600 border-teal-200' :
                              'bg-amber-50 text-amber-600 border-amber-200'
                            }`}>
                              {app.status === 'PENDING' ? 'Chờ xác nhận' :
                               app.status === 'CONFIRMED' ? 'Đã xác nhận' :
                               app.status === 'CANCELLED' ? 'Đã hủy' :
                               app.status === 'COMPLETED' ? 'Hoàn thành' : app.status}
                            </span>
                          </div>
                          
                          <div className="text-xs text-slate-500 space-y-1">
                            <p className="font-semibold text-slate-600">
                              Lý do: <span className="font-normal text-slate-500 italic">"{app.reason || 'Khám định kỳ'}"</span>
                            </p>
                            <p className="font-semibold text-slate-600">
                              Bác sĩ phụ trách: <span className="font-bold text-teal-600">{app.doctor?.specialization || app.doctor?.fullName || 'Đang chờ phân phối bác sĩ...'}</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right font-medium text-xs text-slate-400 bg-white border border-slate-100 sm:border-none p-2.5 sm:p-0 rounded-xl shadow-sm sm:shadow-none flex sm:flex-col justify-between sm:justify-start gap-1">
                          <span className="font-bold text-slate-700 block text-sm">
                            {new Date(app.appointmentTime).toLocaleDateString('vi-VN')}
                          </span>
                          <span className="text-[11px] font-semibold text-pink-600 block mt-0.5">
                            {new Date(app.appointmentTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons for Patient */}
                      {(app.status === 'PENDING' || app.status === 'CONFIRMED' || app.status === 'SCHEDULED') && (
                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                          {/* Cancel button */}
                          <button
                            onClick={() => handlePatientCancel(app.id)}
                            disabled={actionLoadingId === app.id}
                            className="px-3.5 py-1.5 border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-600 hover:bg-red-50/50 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                          >
                            Hủy lịch hẹn
                          </button>

                          {/* Dual confirmation button */}
                          {app.status === 'CONFIRMED' && (
                            <>
                              {app.patientConfirmed ? (
                                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                                  ✓ Mẹ đã xác nhận khám xong
                                </span>
                              ) : (
                                <>
                                  {new Date(app.appointmentTime).getTime() > new Date().getTime() ? (
                                    <span className="text-xs text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-center italic font-medium">
                                      Chờ đến giờ hẹn để xác nhận
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => handlePatientConfirm(app.id)}
                                      disabled={actionLoadingId === app.id}
                                      className="px-3.5 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-pink-600/10 active:scale-95 disabled:opacity-50"
                                    >
                                      Mẹ xác nhận đã khám xong
                                    </button>
                                  )}
                                </>
                              )}
                              
                              <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-semibold ${
                                app.doctorConfirmed 
                                  ? 'bg-teal-50 text-teal-600 border-teal-100'
                                  : 'bg-slate-50 text-slate-400 border-slate-100'
                              }`}>
                                {app.doctorConfirmed ? 'Bác sĩ đã xác nhận' : 'Bác sĩ chưa xác nhận'}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-slate-50 pt-4 text-center">
            <Link 
              to="/booking" 
              className="inline-flex items-center text-pink-600 font-bold hover:text-pink-700 text-sm group"
            >
              <span>Lên lịch hẹn khám mới</span>
              <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right side: Quick Actions Grid */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <Heart className="w-5 h-5 text-pink-600" />
            <span>Thao tác nhanh</span>
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            
            {/* Record Health Metric */}
            <Link to="/tracking" className="group flex items-center p-5 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-pink-300 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <Activity className="w-6 h-6" />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="font-bold text-slate-800 group-hover:text-pink-600 transition-colors text-sm">Nhập chỉ số của mẹ</h4>
                <p className="text-xs text-slate-400 mt-0.5">Cân nặng, huyết áp thai kỳ...</p>
              </div>
            </Link>

            {/* Book Appointment */}
            <Link to="/booking" className="group flex items-center p-5 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-pink-300 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <Calendar className="w-6 h-6" />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="font-bold text-slate-800 group-hover:text-pink-600 transition-colors text-sm">Đặt lịch khám trực tuyến</h4>
                <p className="text-xs text-slate-400 mt-0.5">Khám định kỳ với bác sĩ chuyên khoa</p>
              </div>
            </Link>

            {/* Baby Care (dynamic suggestion) */}
            <Link to="/baby-care" className="group flex items-center p-5 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-pink-300 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <Baby className="w-6 h-6" />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="font-bold text-slate-800 group-hover:text-pink-600 transition-colors text-sm">Nhật ký bé sơ sinh</h4>
                <p className="text-xs text-slate-400 mt-0.5">Theo dõi chiều cao, cân nặng, tiêm chủng</p>
              </div>
            </Link>
            
            {/* AI Screening Wizard */}
            <Link to="/screening/wizard" className="group flex items-center p-5 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-pink-300 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="font-bold text-slate-800 group-hover:text-pink-600 transition-colors text-sm">Sàng lọc triệu chứng AI</h4>
                <p className="text-xs text-slate-400 mt-0.5">Hỏi HolaBaby AI và phân tầng nguy cơ y khoa</p>
              </div>
            </Link>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
