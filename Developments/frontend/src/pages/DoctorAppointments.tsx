import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Check, X, Calendar, User, Phone, Clock, ShieldAlert } from 'lucide-react';

interface Patient {
  id: number;
  fullName: string;
  user: {
    username: string;
    email: string;
    phoneNumber: string;
  };
}

interface Appointment {
  id: number;
  appointmentTime: string;
  reason: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'SCHEDULED' | 'COMPLETED';
  patient: Patient;
  doctorConfirmed?: boolean;
  patientConfirmed?: boolean;
}

export default function DoctorAppointments() {
  const { username } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  async function fetchAppointments() {
    try {
      setIsLoading(true);
      // 1. Fetch Doctor Profile by Username to get ID
      const docRes = await fetch(`/api/doctors/user/${username || 'doctor'}`);
      let doctorId = 1;
      if (docRes.ok) {
        const docData = await docRes.json();
        doctorId = docData.id;
      }
      
      // 2. Fetch Appointments
      const res = await fetch(`/api/appointments/doctor/${doctorId}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
      // Fallback
      const res = await fetch('/api/appointments/doctor/1');
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
  }, [username]);

  const handleUpdateStatus = async (appointmentId: number, status: 'CONFIRMED' | 'CANCELLED') => {
    try {
      setActionLoadingId(appointmentId);
      setMessage(null);
      
      const response = await fetch(`/api/appointments/${appointmentId}/status?status=${status}`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Không thể cập nhật trạng thái lịch khám');
      }

      setMessage({
        text: `Đã ${status === 'CONFIRMED' ? 'XÁC NHẬN' : 'TỪ CHỐI'} lịch khám thành công!`,
        type: 'success',
      });

      // Refresh list
      await fetchAppointments();
    } catch (err: any) {
      setMessage({
        text: err.message || 'Có lỗi xảy ra khi cập nhật trạng thái',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDoctorConfirm = async (appointmentId: number) => {
    try {
      setActionLoadingId(appointmentId);
      setMessage(null);
      
      const response = await fetch(`/api/appointments/${appointmentId}/doctor-confirm`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Không thể xác nhận hoàn thành khám');
      }

      setMessage({
        text: 'Bác sĩ đã xác nhận hoàn thành khám thành công!',
        type: 'success',
      });

      // Refresh list
      await fetchAppointments();
    } catch (err: any) {
      setMessage({
        text: err.message || 'Có lỗi xảy ra khi xác nhận',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredAppointments = appointments.filter(app => {
    if (activeTab === 'ALL') return true;
    return app.status === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Quản lý Lịch hẹn khám</h2>
          <p className="text-sm text-slate-500">Phê duyệt, hoãn hoặc hủy lịch hẹn khám của các mẹ bầu đăng ký.</p>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex border-b border-slate-200">
        {[
          { key: 'ALL', label: 'Tất cả lịch khám' },
          { key: 'COMPLETED', label: 'Đã hoàn thành' },
          { key: 'CANCELLED', label: 'Đã hủy' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2.5 font-semibold text-sm -mb-px transition-colors duration-200 border-b-2 ${
              activeTab === tab.key
                ? 'border-teal-600 text-teal-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification Toast */}
      {message && (
        <div className={`p-4 rounded-xl border flex items-center space-x-3 text-sm font-medium ${
          message.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          <span>{message.text}</span>
        </div>
      )}

      {/* Table & List View */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-500"></div>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400">
          <Calendar className="w-16 h-16 text-teal-100 mx-auto mb-4" />
          <p className="font-semibold text-lg text-slate-700 mb-1">Không tìm thấy lịch hẹn</p>
          <p className="text-sm">Không có dữ liệu lịch hẹn nào trùng khớp với trạng thái đã lọc.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredAppointments.map(app => (
            <div 
              key={app.id} 
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-all duration-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              {/* Patient Details column */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                    <User className="w-5 h-5 text-teal-600" />
                    <span>{app.patient?.fullName || 'Bệnh nhân chưa xác định'}</span>
                  </h3>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase border ${
                    app.status === 'CONFIRMED'
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      : app.status === 'COMPLETED'
                      ? 'bg-purple-50 text-purple-600 border-purple-200'
                      : app.status === 'CANCELLED'
                      ? 'bg-red-50 text-red-600 border-red-200'
                      : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}>
                    {app.status === 'SCHEDULED' ? 'MỚI ĐẶT' : app.status === 'COMPLETED' ? 'HOÀN THÀNH' : app.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-600">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{new Date(app.appointmentTime).toLocaleString('vi-VN')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>SĐT: {app.patient?.user?.phoneNumber || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2 md:col-span-2">
                    <ShieldAlert className="w-4 h-4 text-slate-400" />
                    <span className="truncate">Lý do khám: <strong className="text-slate-700 font-semibold">{app.reason}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons column */}
              {(app.status === 'PENDING' || app.status === 'SCHEDULED') && (
                <div className="flex items-center space-x-3 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0">
                  <button
                    onClick={() => handleUpdateStatus(app.id, 'CONFIRMED')}
                    disabled={actionLoadingId === app.id}
                    className="flex-1 md:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 active:scale-95 transition-all duration-200 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>Xác nhận</span>
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(app.id, 'CANCELLED')}
                    disabled={actionLoadingId === app.id}
                    className="flex-1 md:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-semibold hover:bg-red-50 hover:text-red-600 hover:border-red-200 active:scale-95 transition-all duration-200 disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    <span>Từ chối lịch</span>
                  </button>
                </div>
              )}

              {app.status === 'CONFIRMED' && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0">
                  {app.doctorConfirmed ? (
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200 text-center">
                      ✓ Bạn đã xác nhận khám xong
                    </span>
                  ) : (
                    <>
                      {new Date(app.appointmentTime).getTime() > new Date().getTime() ? (
                        <span className="text-xs text-slate-400 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-center italic">
                          Chờ đến giờ hẹn để xác nhận
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDoctorConfirm(app.id)}
                          disabled={actionLoadingId === app.id}
                          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/10 active:scale-95 transition-all duration-200 disabled:opacity-50"
                        >
                          <Check className="w-4 h-4" />
                          <span>Xác nhận khám xong</span>
                        </button>
                      )}
                    </>
                  )}

                  <span className={`text-[10px] px-3 py-2 rounded-xl border text-center font-bold uppercase tracking-wider ${
                    app.patientConfirmed 
                      ? 'bg-purple-50 text-purple-600 border-purple-200'
                      : 'bg-slate-50 text-slate-400 border-slate-100'
                  }`}>
                    {app.patientConfirmed ? '✓ Mẹ đã xác nhận' : 'Mẹ chưa xác nhận'}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
