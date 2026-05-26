import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Users, ShieldAlert, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface User {
  username: string;
  email: string;
  phoneNumber: string;
}

interface Patient {
  id: number;
  fullName: string;
  user: User;
}

interface Appointment {
  id: number;
  appointmentTime: string;
  reason: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'SCHEDULED';
  patient: Patient;
}

interface ScreeningSession {
  id: number;
  triageLevel: 'GREEN' | 'YELLOW' | 'RED';
  summary: string;
  createdAt: string;
  patient: Patient;
}

export default function DoctorDashboard() {
  const { username } = useAuth();
  const [doctor, setDoctor] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [screenings, setScreenings] = useState<ScreeningSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        // 1. Fetch Doctor Profile by Username
        const docRes = await fetch(`/api/doctors/user/${username || 'doctor'}`);
        if (!docRes.ok) throw new Error('Doctor not found');
        const docData = await docRes.json();
        setDoctor(docData);

        // 2. Fetch Doctor Appointments
        const appRes = await fetch(`/api/appointments/doctor/${docData.id}`);
        if (appRes.ok) {
          const appData = await appRes.json();
          setAppointments(appData);
        }

        // 3. Fetch All Screening Sessions
        const scrRes = await fetch('/api/screening/sessions');
        if (scrRes.ok) {
          const scrData = await scrRes.json();
          setScreenings(scrData);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        // Fallback for demo if no doctor is assigned to user yet
        setDoctor({ id: 1, specialization: 'Sản - Phụ khoa', licenseNumber: 'CB-12345' });
        const appRes = await fetch('/api/appointments/doctor/1');
        if (appRes.ok) {
          const appData = await appRes.json();
          setAppointments(appData);
        }
        const scrRes = await fetch('/api/screening/sessions');
        if (scrRes.ok) {
          const scrData = await scrRes.json();
          setScreenings(scrData);
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [username]);

  const upcomingAppointments = appointments.filter(app => 
    app.status === 'CONFIRMED' || app.status === 'SCHEDULED' || app.status === 'PENDING'
  ).sort((a, b) => new Date(a.appointmentTime).getTime() - new Date(b.appointmentTime).getTime());

  const highRiskSessions = screenings.filter(scr => 
    scr.triageLevel === 'RED' || scr.triageLevel === 'YELLOW'
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-700 p-8 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        <div className="relative z-10 space-y-2">
          <h2 className="text-3xl font-bold font-display">
            Chào Bác sĩ, {username || 'Doctor'}!
          </h2>
          <p className="text-teal-100 max-w-xl">
            Chào mừng bạn quay lại hệ thống CareBridge. Chúc bạn có một ngày làm việc tuyệt vời để bảo vệ sức khỏe cho mẹ và con yêu!
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-sm text-teal-50">
            <span className="bg-teal-500/30 px-3 py-1 rounded-full border border-teal-400/20">
              Chuyên khoa: {doctor?.specialization || 'Sản - Phụ khoa'}
            </span>
            <span className="bg-teal-500/30 px-3 py-1 rounded-full border border-teal-400/20">
              Mã giấy phép: {doctor?.licenseNumber || 'CB-12345'}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Lịch khám sắp tới</p>
            <p className="text-2xl font-bold text-slate-800">{upcomingAppointments.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-red-50 rounded-lg text-red-600">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Cảnh báo Triage</p>
            <p className="text-2xl font-bold text-slate-800">{highRiskSessions.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Tổng bệnh nhân</p>
            <p className="text-2xl font-bold text-slate-800">
              {Array.from(new Set(appointments.map(a => a.patient?.id))).length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Appointments Card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              <span>Lịch khám sắp tới</span>
            </h3>
            <Link 
              to="/doctor/appointments" 
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors"
            >
              Xem tất cả
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingAppointments.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <CheckCircle className="w-12 h-12 text-teal-200 mx-auto mb-3" />
                <p>Không có lịch khám nào sắp tới</p>
              </div>
            ) : (
              upcomingAppointments.slice(0, 5).map(app => (
                <div key={app.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-800">{app.patient?.fullName || 'Bệnh nhân'}</p>
                    <p className="text-xs text-slate-500">
                      Lý do: <span className="text-slate-700">{app.reason}</span>
                    </p>
                    <p className="text-xs text-teal-600 font-medium">
                      Thời gian: {new Date(app.appointmentTime).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase border ${
                    app.status === 'CONFIRMED'
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      : app.status === 'PENDING'
                      ? 'bg-amber-50 text-amber-600 border-amber-200'
                      : 'bg-blue-50 text-blue-600 border-blue-200'
                  }`}>
                    {app.status === 'CONFIRMED' ? 'XÁC NHẬN' : app.status === 'PENDING' ? 'CHỜ DUYỆT' : 'MỚI ĐẶT'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* High Risk Screening Alerts */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>Cảnh báo nguy cơ cao (AI Triage)</span>
            </h3>
            <Link 
              to="/doctor/screening" 
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors"
            >
              Xem tất cả
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {highRiskSessions.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <CheckCircle className="w-12 h-12 text-emerald-200 mx-auto mb-3" />
                <p>Tuyệt vời! Không có mẹ bầu nào gặp rủi ro cảnh báo</p>
              </div>
            ) : (
              highRiskSessions.slice(0, 5).map(scr => (
                <div key={scr.id} className="p-4 hover:bg-slate-50 transition-colors flex items-start space-x-3">
                  <div className={`p-1.5 rounded-lg mt-0.5 ${
                    scr.triageLevel === 'RED' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-slate-800 truncate">{scr.patient?.fullName || 'Mẹ bầu'}</p>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                        scr.triageLevel === 'RED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        Nguy cơ: {scr.triageLevel === 'RED' ? 'ĐỎ' : 'VÀNG'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 italic">
                      "{scr.summary || 'Đang cập nhật tóm tắt y tế...'}"
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Tự động phân tầng: {new Date(scr.createdAt || new Date()).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
