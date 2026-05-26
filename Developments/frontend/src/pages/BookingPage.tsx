import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useAuth } from "../contexts/AuthContext";
import { Lock, CalendarDays, Clock, UserRound, CheckCircle2, Loader2, Sparkles, Heart, Baby, Smile } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "../components/ui/input";
import api from "../api/axios";

export default function BookingPage() {
  const doctorId = useParams();
  const { isAuthenticated, username } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    console.log("Booking for doctor:", doctorId);
  }, [doctorId]);
  
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  
  // Category & Baby profiles states
  const [category, setCategory] = useState("PREGNANCY"); // PREGNANCY, BABY, PSYCHOLOGY
  const [babies, setBabies] = useState<any[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState("");
  const [patientId, setPatientId] = useState<number | null>(null);
  const [patient, setPatient] = useState<any>(null);
  const [busyTimes, setBusyTimes] = useState<string[]>([]);
  const [currentDoctor, setCurrentDoctor] = useState<any>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Fetch patient profile and restore AI screening summary/category on load
  useEffect(() => {
    if (!username) return;

    const fetchPatientData = async () => {
      try {
        const patientRes = await api.get(`/patients/user/${username}`);
        setPatient(patientRes.data);
        setPatientId(patientRes.data.id);
      } catch (err) {
        console.error("Error loading patient profile:", err);
      }
    };
    fetchPatientData();

    // Summary pre-fill
    const summaryKey = username ? `recentScreeningSummary_${username}` : "recentScreeningSummary_guest";
    const summary = localStorage.getItem(summaryKey);
    if (summary) {
      setReason(summary);
    }

    // Category pre-fill if referred from AI screening
    const categoryKey = username ? `recentScreeningCategory_${username}` : "recentScreeningCategory_guest";
    const aiCategory = localStorage.getItem(categoryKey);
    if (aiCategory) {
      setCategory(aiCategory);
    }
  }, [username]);

  // Load babies list when Category is BABY and patientId is loaded
  useEffect(() => {
    if (category === "BABY" && patientId) {
      const fetchBabies = async () => {
        try {
          const res = await api.get(`/baby-care/profile/patient/${patientId}`);
          setBabies(res.data || []);
          if (res.data && res.data.length > 0) {
            setSelectedBabyId(String(res.data[0].id));
          }
        } catch (err) {
          console.error("Error loading babies list:", err);
        }
      };
      fetchBabies();
    }
  }, [category, patientId]);

  const getCurrentDoctor = () => {
    if (category === "PREGNANCY") {
      return patient?.doctor || null;
    } else if (category === "PSYCHOLOGY") {
      return patient?.psychologist || null;
    } else if (category === "BABY") {
      const selectedBaby = babies.find(b => String(b.id) === selectedBabyId);
      return selectedBaby?.doctor || null;
    }
    return null;
  };

  useEffect(() => {
    const doc = getCurrentDoctor();
    setCurrentDoctor(doc);
    
    if (doc && selectedDate) {
      const fetchDoctorAppointments = async () => {
        try {
          const res = await api.get(`/appointments/doctor/${doc.id}`);
          const doctorAppts = res.data || [];
          
          const booked = doctorAppts
            .filter((app: any) => {
              const appDate = app.appointmentTime.split('T')[0];
              return appDate === selectedDate && (app.status === 'CONFIRMED' || app.status === 'SCHEDULED' || app.status === 'PENDING');
            })
            .map((app: any) => {
              const appTimeStr = app.appointmentTime.split('T')[1]?.substring(0, 5);
              return appTimeStr;
            });
          setBusyTimes(booked);
        } catch (err) {
          console.error("Error loading doctor busy slots:", err);
          setBusyTimes([]);
        }
      };
      fetchDoctorAppointments();
    } else {
      setBusyTimes([]);
    }
  }, [category, selectedBabyId, patient, selectedDate, babies]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) {
      setBookingError("Vui lòng chọn ngày và giờ khám.");
      return;
    }

    const now = new Date();
    const bookingDateTime = new Date(`${selectedDate}T${selectedTime}`);
    if (bookingDateTime <= now) {
      setBookingError("Thời gian hẹn khám phải nằm trong tương lai.");
      return;
    }

    if (category === "BABY" && !selectedBabyId) {
      setBookingError("Vui lòng chọn hồ sơ bé sơ sinh cần khám.");
      return;
    }

    if (currentDoctor && busyTimes.includes(selectedTime)) {
      setBookingError(`Khung giờ này Bác sĩ ${currentDoctor.fullName} đã có lịch bận. Vui lòng chọn giờ khác!`);
      return;
    }

    setBookingError("");
    setIsSubmitting(true);
    
    try {
      await api.post('/appointments/book', {
        username,
        date: selectedDate,
        time: selectedTime,
        reason,
        category,
        babyId: category === "BABY" && selectedBabyId ? Number(selectedBabyId) : null
      });

      // Clear the screening summary & category once booked successfully
      const summaryKey = username ? `recentScreeningSummary_${username}` : "recentScreeningSummary_guest";
      const categoryKey = username ? `recentScreeningCategory_${username}` : "recentScreeningCategory_guest";
      localStorage.removeItem(summaryKey);
      localStorage.removeItem(categoryKey);

      setBookingSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "Có lỗi xảy ra khi đặt lịch. Vui lòng thử lại.";
      setBookingError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = ["08:00", "09:00", "10:30", "13:30", "15:00", "16:30"];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Đặt lịch khám sản phụ khoa</h1>

      {!isAuthenticated ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
          <div className="w-20 h-20 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Bạn chưa đăng nhập</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Để hệ thống có thể lưu trữ hồ sơ bệnh án và nhắc lịch khám, vui lòng đăng nhập hoặc tạo tài khoản mới.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="w-full sm:w-auto px-8 bg-pink-600 hover:bg-pink-700 text-white" asChild>
              <Link to="/login" state={{ from: location }}>Đăng nhập ngay</Link>
            </Button>
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 border-pink-200 text-pink-600 hover:bg-pink-50" asChild>
              <Link to="/register">Tạo tài khoản</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Thông tin đăng ký lịch hẹn</h2>
          
          <div className="space-y-6">
            {/* Loại hình khám Selection Card Group */}
            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center text-gray-700">
                <Sparkles className="w-4 h-4 mr-2 text-pink-500" /> Chọn loại hình khám
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setCategory("PREGNANCY")}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start space-x-3 ${
                    category === "PREGNANCY"
                      ? "border-pink-500 bg-pink-50/50 shadow-sm ring-1 ring-pink-500/20"
                      : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${category === "PREGNANCY" ? "bg-pink-500 text-white" : "bg-pink-50 text-pink-500"}`}>
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800">Khám thai kỳ</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Bác sĩ Sản phụ khoa theo dõi định kỳ</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCategory("BABY")}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start space-x-3 ${
                    category === "BABY"
                      ? "border-cyan-500 bg-cyan-50/30 shadow-sm ring-1 ring-cyan-500/20"
                      : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${category === "BABY" ? "bg-cyan-500 text-white" : "bg-cyan-50 text-cyan-500"}`}>
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800">Khám sơ sinh</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Bác sĩ Nhi khoa chăm sóc sức khỏe cho bé</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCategory("PSYCHOLOGY")}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start space-x-3 ${
                    category === "PSYCHOLOGY"
                      ? "border-violet-500 bg-violet-50/30 shadow-sm ring-1 ring-violet-500/20"
                      : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${category === "PSYCHOLOGY" ? "bg-violet-500 text-white" : "bg-violet-50 text-violet-500"}`}>
                    <Smile className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800">Chăm sóc tâm lý</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Bác sĩ tâm lý giải tỏa căng thẳng thai kỳ</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Hiển thị bác sĩ phụ trách đã được ghép */}
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              {currentDoctor ? (
                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-center space-x-3 text-emerald-800">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <UserRound className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-emerald-600">Bác sĩ đồng hành của bạn</span>
                    <span className="block font-bold text-sm mt-0.5">
                      Bác sĩ {currentDoctor.fullName || currentDoctor.user?.fullName || 'Đang chờ phân phối bác sĩ...'} <span className="font-normal text-xs text-slate-500">({currentDoctor.specialization || 'Chuyên khoa ' + (category === 'BABY' ? 'Nhi' : category === 'PSYCHOLOGY' ? 'Tâm lý' : 'Sản-Phụ')})</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50/60 border border-slate-100 rounded-2xl flex items-center space-x-3 text-slate-500">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">Chưa được ghép cặp</span>
                    <span className="block text-xs mt-0.5 font-medium leading-relaxed">
                      Mẹ chưa có bác sĩ phụ trách riêng cho chuyên khoa này. Hệ thống sẽ tự động ghép bác sĩ phù hợp nhất sau khi mẹ đặt lịch khám lần đầu.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Baby selector dropdown (only show if category is BABY) */}
            {category === "BABY" && (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                <label className="text-sm font-semibold flex items-center text-gray-700">
                  <Baby className="w-4 h-4 mr-2 text-cyan-500" /> Chọn hồ sơ bé sơ sinh cần khám
                </label>
                {babies.length === 0 ? (
                  <div className="p-3 bg-amber-50 text-amber-800 rounded-xl text-xs border border-amber-200">
                    Bạn chưa có hồ sơ bé nào. Vui lòng thêm hồ sơ bé sơ sinh tại phân hệ <Link to="/baby-care" className="underline font-bold">Baby Care</Link> trước khi đặt lịch khám nhi.
                  </div>
                ) : (
                  <select
                    value={selectedBabyId}
                    onChange={(e) => setSelectedBabyId(e.target.value)}
                    className="h-12 w-full max-w-sm px-3 rounded-xl border-2 border-slate-100 bg-white outline-none focus:border-cyan-500 focus:ring-0 text-slate-700 font-semibold"
                  >
                    {babies.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bé {b.babyName} ({b.gender === 'BOY' ? 'Bé Trai' : 'Bé Gái'})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center text-gray-700">
                <CalendarDays className="w-4 h-4 mr-2 text-pink-500" /> Chọn ngày khám
              </label>
              <Input 
                type="date" 
                className="h-12 w-full max-w-sm focus-visible:ring-pink-500 focus-visible:border-pink-500" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={todayStr}
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center text-gray-700">
                <Clock className="w-4 h-4 mr-2 text-pink-500" /> Chọn giờ khám
              </label>
              
              {!selectedDate ? (
                <p className="text-xs text-slate-400 italic">Vui lòng chọn ngày khám trước để kiểm tra lịch bận của bác sĩ.</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {timeSlots.map((time) => {
                    const isBusy = busyTimes.includes(time);
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setSelectedTime(time)}
                        className={`px-5 py-3 rounded-xl border-2 font-semibold transition-all relative flex flex-col items-center justify-center min-w-[100px] ${
                          isBusy
                            ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed line-through opacity-60"
                            : selectedTime === time 
                            ? "border-pink-500 bg-pink-50 text-pink-600 shadow-sm" 
                            : "border-gray-100 hover:border-pink-200 text-gray-600 bg-white"
                        }`}
                      >
                        <span>{time}</span>
                        {isBusy && (
                          <span className="text-[9px] font-extrabold text-red-500 uppercase tracking-wide mt-0.5 no-underline animate-pulse">
                            Bận
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold flex items-center text-gray-700">
                <UserRound className="w-4 h-4 mr-2 text-pink-500" /> Triệu chứng / Ghi chú cho bác sĩ
              </label>
              <textarea 
                className="w-full min-h-[120px] p-4 rounded-xl border-2 border-gray-100 focus:border-pink-400 focus:ring-0 outline-none transition-colors text-gray-700"
                placeholder="Vui lòng mô tả ngắn gọn triệu chứng hoặc mong muốn của bạn..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              ></textarea>
            </div>

            <div className="pt-6 mt-6 border-t border-gray-100">
              {bookingError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                  {bookingError}
                </div>
              )}
              {bookingSuccess && (
                <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-xl flex items-center justify-center border border-green-100 font-medium">
                  <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" /> Đặt lịch khám thành công! Đang quay lại trang cá nhân...
                </div>
              )}
              <Button 
                size="lg" 
                className="w-full h-14 text-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-md shadow-pink-200" 
                onClick={handleBooking}
                disabled={isSubmitting || bookingSuccess}
              >
                {isSubmitting ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Đang xử lý...</>
                ) : (
                  "Xác nhận Đặt lịch khám"
                )}
              </Button>
              <p className="text-center text-sm text-gray-400 mt-4">
                Thông tin phê duyệt lịch hẹn sẽ được thông báo ngay trên hệ thống chăm sóc CareBridge.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
