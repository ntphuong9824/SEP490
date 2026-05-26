import { useState, useEffect } from 'react';
import { Calendar, Clock, User, HeartPulse, Sparkles, CheckCircle2, UserCheck, AlertCircle, X, Search, CalendarDays, Baby, Smile } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

interface Patient {
  id: number;
  fullName: string;
  user: {
    username: string;
    phoneNumber: string;
    fullName?: string;
  };
}

interface Doctor {
  id: number;
  fullName: string;
  specialty?: string;
  specialization?: string;
  user: {
    username: string;
    fullName?: string;
  };
  clinic?: {
    name: string;
  };
}

interface Appointment {
  id: number;
  patient: Patient;
  doctor: Doctor | null;
  appointmentTime: string;
  reason: string;
  status: 'PENDING' | 'CONFIRMED' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  category?: 'PREGNANCY' | 'BABY' | 'PSYCHOLOGY';
}

export default function ManagerDashboard() {
  const { username } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'ASSIGNED'>('PENDING');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [searchDoctor, setSearchDoctor] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [apptsRes, docsRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/doctors')
      ]);
      
      // Sort newest appointments first
      const rawAppts = Array.isArray(apptsRes.data) ? apptsRes.data : [];
      const rawDocs = Array.isArray(docsRes.data) ? docsRes.data : [];
      
      const sortedAppts = [...rawAppts].sort((a: any, b: any) => b.id - a.id);
      setAppointments(sortedAppts);
      setDoctors(rawDocs);
    } catch (error) {
      console.error("Error fetching manager data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssignDoctor = async (doctorId: number) => {
    if (!selectedAppointment) return;
    try {
      setIsAssigning(true);
      await api.patch(`/appointments/${selectedAppointment.id}/assign-doctor?doctorId=${doctorId}`);
      
      setSuccessMessage(`Đã phân phối thành công lịch hẹn cho bác sĩ phụ trách!`);
      setShowAssignModal(false);
      setSelectedAppointment(null);
      
      // Reload data
      await fetchData();
      
      setTimeout(() => {
        setSuccessMessage("");
      }, 3500);
    } catch (error) {
      console.error("Error assigning doctor:", error);
      alert("Có lỗi xảy ra khi gán lịch khám cho bác sĩ.");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleConfirmAppointment = async (apptId: number, doctorId: number) => {
    try {
      setIsAssigning(true);
      await api.patch(`/appointments/${apptId}/assign-doctor?doctorId=${doctorId}`);
      setSuccessMessage(`Đã xác nhận thành công lịch khám của mẹ với bác sĩ phụ trách!`);
      
      // Reload data
      await fetchData();
      
      setTimeout(() => {
        setSuccessMessage("");
      }, 3500);
    } catch (error) {
      console.error("Error confirming appointment:", error);
      alert("Có lỗi xảy ra khi xác nhận lịch khám.");
    } finally {
      setIsAssigning(false);
    }
  };

  const pendingAppointments = appointments.filter(a => a.doctor === null || a.status === 'PENDING');
  const assignedAppointments = appointments.filter(a => a.doctor !== null && a.status !== 'PENDING');

  // Helper to filter doctors by appointment clinical category
  const getEligibleDoctors = (category?: string) => {
    if (!category) return doctors;
    const cat = category.toUpperCase();
    return doctors.filter(doc => {
      const spec = ((doc.specialization || doc.specialty || "")).toUpperCase();
      if (cat === 'PREGNANCY') {
        return spec.includes('OBSTETRICIAN') || spec.includes('SẢN');
      } else if (cat === 'BABY') {
        return spec.includes('PEDIATRICIAN') || spec.includes('NHI');
      } else if (cat === 'PSYCHOLOGY') {
        return spec.includes('PSYCHOLOGIST') || spec.includes('TÂM LÝ');
      }
      return true;
    });
  };

  const filteredDoctors = doctors.filter(doc => 
    (doc.fullName || doc.user?.fullName || "").toLowerCase().includes(searchDoctor.toLowerCase()) ||
    ((doc.specialization || doc.specialty || "")).toLowerCase().includes(searchDoctor.toLowerCase())
  );

  // Helper to format date and time beautifully
  const formatDateTime = (dateTimeStr: string) => {
    const d = new Date(dateTimeStr);
    const dateStr = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    return { dateStr, timeStr };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner - Premium Amber/Yellow Gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 p-8 text-white shadow-md">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        <div className="relative z-10 space-y-2">
          <h2 className="text-3xl font-bold font-display">
            Chào Quản lý, {username || 'Admin'}!
          </h2>
          <p className="text-amber-50 max-w-xl text-sm font-light">
            Chào mừng bạn quay lại hệ thống CareBridge. Chúc bạn có một ngày làm việc tuyệt vời để điều phối y khoa thuận tiện, tối ưu và nhanh chóng!
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs text-amber-50">
            <span className="bg-amber-400/30 px-3 py-1 rounded-full border border-amber-300/20 font-medium">
              Vai trò: Điều phối phòng khám
            </span>
            <span className="bg-amber-400/30 px-3 py-1 rounded-full border border-amber-300/20 font-medium">
              Phân khu: CareBridge Premium Clinic
            </span>
          </div>
        </div>
      </div>

      {/* Alert toast message */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-4 rounded-xl flex items-center justify-between shadow-sm animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center space-x-3">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-semibold">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage("")} className="text-emerald-500 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Grid Stats matching doctor dashboard style */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Chờ xử lý</p>
            <p className="text-2xl font-bold text-slate-800">{pendingAppointments.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-yellow-50 rounded-lg text-yellow-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Đã sắp xếp</p>
            <p className="text-2xl font-bold text-slate-800">{assignedAppointments.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Bác sĩ trực</p>
            <p className="text-2xl font-bold text-slate-800">{doctors.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Tổng lịch hẹn</p>
            <p className="text-2xl font-bold text-slate-800">{appointments.length}</p>
          </div>
        </div>
      </div>

      {/* Split view with main task and helper list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Appointments Table Section (2 cols) */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden lg:col-span-2">
          {/* Section Header */}
          <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-amber-500" />
              <span>Phân phối và điều phối lịch khám</span>
            </h3>
            
            {/* Tabs List */}
            <div className="flex p-0.5 bg-slate-100 rounded-lg border border-slate-200 w-fit">
              <button
                onClick={() => setActiveTab('PENDING')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-200 ${
                  activeTab === 'PENDING'
                    ? 'bg-white text-amber-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Chờ duyệt ({pendingAppointments.length})
              </button>
              <button
                onClick={() => setActiveTab('ASSIGNED')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-200 ${
                  activeTab === 'ASSIGNED'
                    ? 'bg-white text-amber-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Đã gán ({assignedAppointments.length})
              </button>
            </div>
          </div>

          {/* Table / List Body */}
          <div className="divide-y divide-slate-100">
            {(activeTab === 'PENDING' ? pendingAppointments : assignedAppointments).length === 0 ? (
              <div className="p-16 text-center text-slate-400">
                <CheckCircle2 className="w-16 h-16 text-amber-200 mx-auto mb-4" />
                <p className="font-semibold text-slate-600 text-lg">Không có yêu cầu nào</p>
                <p className="text-sm">Tất cả mọi lịch khám trong mục này đã được xử lý ổn định.</p>
              </div>
            ) : (
              (activeTab === 'PENDING' ? pendingAppointments : assignedAppointments).map((appt) => {
                const { dateStr, timeStr } = formatDateTime(appt.appointmentTime);
                const isAiNote = appt.reason?.includes("AI") || appt.reason?.includes("khảo sát");

                return (
                  <div key={appt.id} className="p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:justify-between md:items-center gap-6">
                    <div className="flex-1 space-y-3 min-w-0">
                      {/* Patient Row */}
                      <div className="flex items-center space-x-3.5">
                        <div className="w-10 h-10 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl flex items-center justify-center font-bold shadow-sm">
                          {appt.patient?.fullName?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-800 text-sm">{appt.patient?.fullName}</p>
                            {/* Category Badge */}
                            {appt.category === 'PREGNANCY' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[9px] font-bold">
                                <HeartPulse className="w-3 h-3 text-rose-500" /> Khám Thai kỳ
                              </span>
                            )}
                            {appt.category === 'BABY' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-bold">
                                <Baby className="w-3 h-3 text-blue-500" /> Khám Sơ sinh
                              </span>
                            )}
                            {appt.category === 'PSYCHOLOGY' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-[9px] font-bold">
                                <Smile className="w-3 h-3 text-purple-500" /> Chăm sóc Tâm lý
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">SĐT: {appt.patient?.user?.phoneNumber || 'Không có'}</p>
                        </div>
                      </div>

                      {/* Appointment Time row */}
                      <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                        <div className="flex items-center space-x-1.5">
                          <CalendarDays className="w-4 h-4 text-amber-500" />
                          <span>Ngày: {dateStr}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>Giờ: {timeStr}</span>
                        </div>
                      </div>

                      {/* AI Symptom screening details */}
                      <div className={`p-3.5 rounded-xl text-xs ${
                        isAiNote 
                          ? 'bg-amber-50/50 border border-amber-200/50 text-amber-800' 
                          : 'bg-slate-50 border border-slate-100 text-slate-600'
                      }`}>
                        <div className="flex items-center space-x-1.5 mb-1.5 text-[9px] font-extrabold uppercase tracking-wider">
                          {isAiNote ? (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                              <span className="text-amber-700">HolaBaby AI Cảnh báo sàng lọc</span>
                            </>
                          ) : (
                            <>
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span>Mô tả lý do khám của Mẹ</span>
                            </>
                          )}
                        </div>
                        <p className="leading-relaxed">{appt.reason || 'Không có mô tả triệu chứng.'}</p>
                      </div>
                    </div>

                    {/* Left Action buttons & Doctors assigned */}
                    <div className="flex flex-col items-start md:items-end justify-center space-y-3.5">
                      {appt.doctor ? (
                        <div className="flex items-center space-x-2.5 bg-slate-50 border border-slate-100 px-3.5 py-2 rounded-xl">
                          <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 text-[10px] font-bold">
                            Dr
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{appt.doctor.fullName}</p>
                            <p className="text-[9px] text-emerald-600 font-extrabold tracking-wide uppercase">{appt.doctor.specialization || appt.doctor.specialty || 'Sản - Phụ khoa'}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-amber-600 text-xs font-bold bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                          <span>Chưa có Bác sĩ phụ trách</span>
                        </div>
                      )}

                      {activeTab === 'PENDING' ? (
                        appt.doctor ? (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <button
                              onClick={() => handleConfirmAppointment(appt.id, appt.doctor!.id)}
                              disabled={isAssigning}
                              className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-500/10 transition-all duration-200 active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Xác nhận</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAppointment(appt);
                                setShowAssignModal(true);
                              }}
                              className="flex items-center space-x-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs transition-all duration-200 active:scale-95"
                            >
                              <span>Thay đổi bác sĩ</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedAppointment(appt);
                              setShowAssignModal(true);
                            }}
                            className="flex items-center space-x-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-md shadow-amber-500/10 transition-all duration-200 active:scale-95"
                          >
                            <HeartPulse className="w-3.5 h-3.5" />
                            <span>Phân phối bác sĩ</span>
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedAppointment(appt);
                            setShowAssignModal(true);
                          }}
                          className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs transition-all duration-200 active:scale-95"
                        >
                          <span>Thay đổi bác sĩ</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clinic Doctors sidebar List (1 col) */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden self-start">
          <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-800">Bác sĩ phòng khám</h3>
          </div>
          <div className="p-4 border-b border-slate-50">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm tên hoặc chuyên khoa..."
                value={searchDoctor}
                onChange={(e) => setSearchDoctor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-700 pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          </div>
          <div className="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
            {filteredDoctors.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-400">Không tìm thấy bác sĩ nào</p>
            ) : (
              filteredDoctors.map(doc => (
                <div key={doc.id} className="p-4 flex items-center space-x-3.5 hover:bg-slate-50/50">
                  <div className="w-9 h-9 bg-amber-50 border border-amber-100 text-amber-700 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm">
                    {(doc.fullName || doc.user?.fullName || "D").charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Bác sĩ {doc.fullName || doc.user?.fullName || "Chưa rõ"}</p>
                    <p className="text-[10px] text-amber-600 font-bold uppercase">{doc.specialization || doc.specialty || 'Sản - Phụ khoa'}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{doc.clinic?.name || "CareBridge Clinic"}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Assign Doctor Modal - Styled Premium */}
      {showAssignModal && selectedAppointment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-2xl max-w-xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-xl animate-in scale-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-50 flex justify-between items-start bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                  <UserCheck className="w-5 h-5 text-amber-500" />
                  <span>Phân phối Bác sĩ phụ trách</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Chọn bác sĩ rảnh để gán phụ trách cho lịch hẹn của mẹ bầu <span className="font-bold text-amber-600">{selectedAppointment.patient?.fullName}</span>.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedAppointment(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-slate-50 bg-slate-50/20">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm kiếm bác sĩ theo họ tên hoặc chuyên khoa..."
                  value={searchDoctor}
                  onChange={(e) => setSearchDoctor(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-700 pl-11 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-amber-500 transition-colors placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Doctors List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3.5 max-h-[380px]">
              {(() => {
                const eligibleDocs = getEligibleDoctors(selectedAppointment?.category);
                const filteredEligible = eligibleDocs.filter(doc => 
                  (doc.fullName || "").toLowerCase().includes(searchDoctor.toLowerCase()) ||
                  ((doc.specialization || doc.specialty || "")).toLowerCase().includes(searchDoctor.toLowerCase())
                );
                
                if (filteredEligible.length === 0) {
                  return (
                    <div className="text-center py-10 text-slate-400">
                      <User className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                      <p className="text-xs font-semibold">Không tìm thấy bác sĩ phù hợp chuyên ngành</p>
                      <p className="text-[10px]">Vui lòng kiểm tra lại danh sách hoặc thử từ khóa khác.</p>
                    </div>
                  );
                }

                return filteredEligible.map(doc => {
                  return (
                    <div 
                      key={doc.id}
                      className="p-4 rounded-xl bg-slate-50/50 border border-slate-100 hover:border-amber-100 flex items-center justify-between gap-4 transition-all duration-200 group hover:bg-amber-50/10"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="w-10 h-10 bg-amber-50 border border-amber-100 text-amber-700 group-hover:bg-amber-500 group-hover:text-white rounded-xl flex items-center justify-center font-bold transition-all duration-300">
                          {(doc.fullName || doc.user?.fullName || "D").charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 group-hover:text-amber-700 transition-colors duration-200">Bác sĩ {doc.fullName || doc.user?.fullName || "Chưa rõ"}</p>
                          <p className="text-[10px] text-amber-600 font-extrabold tracking-wide uppercase mt-0.5">Chuyên ngành: {doc.specialization || doc.specialty || 'Sản - Phụ khoa'}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{doc.clinic?.name || "Bệnh viện Sản Phụ Khoa CareBridge"}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAssignDoctor(doc.id)}
                        disabled={isAssigning}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-amber-500 hover:text-white text-slate-700 font-bold rounded-xl text-[10px] transition-all duration-200 shadow-sm border border-slate-200 hover:border-amber-500"
                      >
                        Chọn bác sĩ
                      </button>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
