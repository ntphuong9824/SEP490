import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Button } from '../components/ui/button';
import type { BabyProfile, HealthMetric, Vaccination } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { 
  X, 
  Calendar, 
  Activity, 
  Syringe, 
  Check, 
  Baby, 
  PlusCircle, 
  Scale, 
  Ruler,
  Sparkles,
  Loader2
} from 'lucide-react';

const METRIC_LABELS: Record<string, string> = {
  WEIGHT: 'Cân nặng ⚖️',
  HEIGHT: 'Chiều cao 📏',
  HEAD_CIRCUMFERENCE: 'Vòng đầu 👶',
};

const VACCINE_SUGGESTIONS = [
  'Lao (BCG)',
  'Viêm gan B (VGB) Mũi 2',
  'Bạch hầu, ho gà, uốn ván (6-trong-1) Mũi 1',
  'Phế cầu (Synflorix) Mũi 1',
  'Rotavirus (Liều 1)',
  'Sởi - Quai bị - Rubella (MMR)',
];

const BabyCarePage = () => {
  const { username, hasRole } = useAuth();
  const isDoctor = hasRole('DOCTOR');
  const isPatient = hasRole('PATIENT');
  const [patient, setPatient] = useState<any>(null);
  const [babiesList, setBabiesList] = useState<BabyProfile[]>([]);
  const [profile, setProfile] = useState<BabyProfile | null>(null);
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals visibility state
  const [showMetricModal, setShowMetricModal] = useState(false);
  const [showVaccineModal, setShowVaccineModal] = useState(false);

  // Success toast/message state
  const [toastMessage, setToastMessage] = useState('');

  // Form states - Metric
  const [metricType, setMetricType] = useState('WEIGHT');
  const [metricValue, setMetricValue] = useState('');
  const [metricUnit, setMetricUnit] = useState('kg');
  const [metricDate, setMetricDate] = useState(new Date().toISOString().slice(0, 16));
  const [isSubmittingMetric, setIsSubmittingMetric] = useState(false);

  // Form states - Vaccination
  const [vaccineName, setVaccineName] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [vaccineStatus, setVaccineStatus] = useState<Vaccination['status']>('SCHEDULED');
  const [isSubmittingVaccine, setIsSubmittingVaccine] = useState(false);

  // Registration Form States (for fallback)
  const [regBabyName, setRegBabyName] = useState('');
  const [regBabyBirthdate, setRegBabyBirthdate] = useState(new Date().toISOString().slice(0, 10));
  const [regBabyGender, setRegBabyGender] = useState('MALE');
  const [isRegisteringBaby, setIsRegisteringBaby] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchData = async (currentPatientId: number, targetBabyId?: number) => {
    try {
      setIsLoading(true);
      // Fetch Baby Profiles for the patient
      const profileRes = await api.get(`/baby-care/profile/patient/${currentPatientId}`);
      const babies = Array.isArray(profileRes.data) ? profileRes.data : [];
      setBabiesList(babies);

      if (babies.length === 0) {
        setProfile(null);
        setMetrics([]);
        setVaccinations([]);
        return;
      }

      // Determine active baby
      let baby = babies[0];
      if (targetBabyId) {
        const found = babies.find(b => b.id === targetBabyId);
        if (found) baby = found;
      }
      setProfile(baby);

      // Fetch Baby Metrics & Vaccinations
      const [metricsRes, vaccRes] = await Promise.all([
        api.get(`/baby-care/metrics/${baby.id}`),
        api.get(`/baby-care/vaccinations/${baby.id}`)
      ]);

      // Sort metrics by measured time descending
      const sortedMetrics = [...metricsRes.data].sort((a, b) => 
        new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
      );
      setMetrics(sortedMetrics);

      const sortedVaccinations = [...vaccRes.data].sort((a, b) => 
        new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
      );
      setVaccinations(sortedVaccinations);
    } catch (e) {
      console.error('Error fetching baby care data', e);
      setProfile(null);
      setBabiesList([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch patient profile first
  useEffect(() => {
    if (username) {
      setIsLoading(true);
      api.get(`/patients/user/${username}`)
        .then(res => {
          setPatient(res.data);
        })
        .catch(err => {
          console.error("Lỗi khi tải thông tin mẹ:", err);
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [username]);

  // Fetch baby care details after patient is resolved
  useEffect(() => {
    if (patient?.id) {
      fetchData(patient.id);
    }
  }, [patient]);

  // Handle collaborative dual-confirmation
  const handleConfirmVaccination = async (vaccinationId: number) => {
    try {
      const roleParam = isDoctor ? 'DOCTOR' : 'PATIENT';
      await api.patch(`/baby-care/vaccinations/${vaccinationId}/confirm?role=${roleParam}`);
      showToast('Đã ghi nhận xác nhận tiêm chủng thành công! 💉');
      
      // Refresh vaccinations
      const vaccRes = await api.get(`/baby-care/vaccinations/${profile?.id}`);
      const sortedVacc = [...vaccRes.data].sort((a, b) => 
        new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
      );
      setVaccinations(sortedVacc);
    } catch (e) {
      console.error(e);
      alert('Có lỗi xảy ra khi xác nhận tiêm chủng.');
    }
  };

  // Handle auto unit matching when selecting metric type
  const handleMetricTypeChange = (type: string) => {
    setMetricType(type);
    if (type === 'WEIGHT') setMetricUnit('kg');
    else if (type === 'HEIGHT') setMetricUnit('cm');
    else if (type === 'HEAD_CIRCUMFERENCE') setMetricUnit('cm');
  };

  // Submit Metric Form
  const handleSubmitMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !metricValue || isNaN(parseFloat(metricValue))) {
      alert('Vui lòng nhập giá trị số hợp lệ.');
      return;
    }

    try {
      setIsSubmittingMetric(true);
      const payload = {
        metricType,
        value: parseFloat(metricValue),
        unit: metricUnit,
        measuredAt: new Date(metricDate).toISOString()
      };

      // POST to backend API with babyId query param
      await api.post(`/baby-care/metrics?babyId=${profile.id}`, payload);
      
      showToast('Đã thêm chỉ số sức khỏe của bé thành công! 📈');
      
      // Reset form
      setMetricValue('');
      setMetricDate(new Date().toISOString().slice(0, 16));
      setShowMetricModal(false);
      
      // Reload baby metrics
      const metricsRes = await api.get(`/baby-care/metrics/${profile.id}`);
      const sortedMetrics = [...metricsRes.data].sort((a, b) => 
        new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
      );
      setMetrics(sortedMetrics);
    } catch (error) {
      console.error(error);
      alert('Có lỗi xảy ra khi lưu chỉ số mới.');
    } finally {
      setIsSubmittingMetric(false);
    }
  };

  // Submit Vaccination Form
  const handleSubmitVaccine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !vaccineName.trim()) {
      alert('Vui lòng điền tên vắc xin.');
      return;
    }

    try {
      setIsSubmittingVaccine(true);
      const payload = {
        vaccineName: vaccineName.trim(),
        scheduledDate,
        status: vaccineStatus,
      };

      // POST to backend API with babyId query param
      await api.post(`/baby-care/vaccinations?babyId=${profile.id}`, payload);
      
      showToast('Đã thêm lịch tiêm chủng mới thành công! 💉');
      
      // Reset form
      setVaccineName('');
      setScheduledDate(new Date().toISOString().slice(0, 10));
      setVaccineStatus('SCHEDULED');
      setShowVaccineModal(false);

      // Reload baby vaccinations
      const vaccRes = await api.get(`/baby-care/vaccinations/${profile.id}`);
      const sortedVacc = [...vaccRes.data].sort((a, b) => 
        new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
      );
      setVaccinations(sortedVacc);
    } catch (error) {
      console.error(error);
      alert('Có lỗi xảy ra khi tạo lịch tiêm mới.');
    } finally {
      setIsSubmittingVaccine(false);
    }
  };

  // Handle Register Baby Profile
  const handleRegisterBaby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient?.id || !regBabyName.trim()) {
      alert('Vui lòng điền tên bé.');
      return;
    }

    try {
      setIsRegisteringBaby(true);
      const payload = {
        patient: { id: patient.id },
        babyName: regBabyName.trim(),
        dateOfBirth: regBabyBirthdate,
        gender: regBabyGender
      };

      await api.post('/baby-care/profile', payload);
      showToast('Đã đăng ký hồ sơ em bé sơ sinh thành công! 🎉');
      
      // Reload baby care page details
      await fetchData(patient.id);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi tạo hồ sơ bé. Vui lòng thử lại!');
    } finally {
      setIsRegisteringBaby(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto my-16 bg-white p-8 rounded-3xl border border-slate-100 shadow-xl space-y-6 animate-in fade-in duration-300">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Baby className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 font-display flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            <span>Đăng ký hồ sơ bé sơ sinh</span>
          </h2>
          <p className="text-sm text-slate-500">Mẹ chưa tạo hồ sơ cho bé sơ sinh. Vui lòng điền thông tin nhanh dưới đây để mở nhật ký chăm con.</p>
        </div>

        <form onSubmit={handleRegisterBaby} className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-400 uppercase">Tên của bé</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Anh Minh, Bé Bin..."
              value={regBabyName}
              onChange={(e) => setRegBabyName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-3 rounded-xl focus:outline-none focus:border-teal-500 transition-all font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-400 uppercase">Ngày sinh của bé</label>
              <input
                type="date"
                required
                value={regBabyBirthdate}
                onChange={(e) => setRegBabyBirthdate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-3 rounded-xl focus:outline-none focus:border-teal-500 transition-all font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-400 uppercase">Giới tính</label>
              <select
                value={regBabyGender}
                onChange={(e) => setRegBabyGender(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-3 rounded-xl focus:outline-none focus:border-teal-500 transition-all font-semibold"
              >
                <option value="MALE">Bé Trai 👦</option>
                <option value="FEMALE">Bé Gái 👧</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isRegisteringBaby}
            className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold rounded-2xl shadow-md shadow-teal-600/10 transition-all flex items-center justify-center gap-2"
          >
            {isRegisteringBaby ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Check className="w-5 h-5" />
                <span>Hoàn tất Đăng ký Hồ sơ</span>
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-in fade-in duration-300">
      
      {/* Toast Alert Success */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 border border-emerald-500 text-white px-5 py-4 rounded-xl flex items-center space-x-3 shadow-lg animate-in slide-in-from-bottom-5 duration-300">
          <Check className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Baby Header Banner - Teal/Cyan style matching premium layout */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-teal-700 to-cyan-700 p-8 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/10 shadow-inner">
              <Baby className="w-10 h-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold tracking-tight font-display">Nhật ký bé: {profile.babyName}</h1>
                <span className="bg-white/30 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/10">
                  {profile.gender === 'MALE' ? 'Bé Trai 👦' : 'Bé Gái 👧'}
                </span>
              </div>
              <p className="text-teal-100 text-sm mt-1">Đồng hành cùng bé trong 1.000 ngày đầu đời tươi đẹp nhất.</p>
              
              {/* Baby Switcher Selector if mother has multiple babies */}
              {babiesList.length > 1 && (
                <div className="flex flex-wrap gap-2 mt-3 bg-white/10 p-1.5 rounded-xl border border-white/15 backdrop-blur-sm max-w-fit">
                  <span className="text-[11px] font-bold text-teal-200 self-center px-1.5 uppercase tracking-wide">Nhật ký:</span>
                  {babiesList.map(b => (
                    <button
                      key={b.id}
                      onClick={() => fetchData(patient.id, b.id)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all border ${
                        profile.id === b.id
                          ? 'bg-white text-teal-700 border-white shadow-sm'
                          : 'bg-transparent text-white border-transparent hover:bg-white/10'
                      }`}
                    >
                      {b.babyName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-xl border border-white/10 text-sm flex flex-col sm:items-end font-medium text-teal-50">
            <span className="opacity-75">Ngày sinh: {new Date(profile.dateOfBirth).toLocaleDateString('vi-VN')}</span>
            <span className="opacity-75 mt-1">Mẹ: {patient?.fullName || username}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Health Metrics Card with list and working Add button */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                <Activity className="w-5 h-5 text-teal-600" />
                <span>Chỉ số sức khỏe phát triển</span>
              </h2>
              <span className="text-xs bg-slate-100 text-slate-500 font-semibold px-2.5 py-1 rounded-full">
                {metrics.length} đo lường
              </span>
            </div>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {metrics.length === 0 ? (
                <div className="text-center py-12 text-slate-400 border border-dashed rounded-xl">
                  <Scale className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                  <p className="text-xs font-medium">Chưa có chỉ số nào được ghi nhận</p>
                  <p className="text-[10px] text-slate-400">Hãy thêm cân nặng hoặc chiều cao của bé hôm nay!</p>
                </div>
              ) : (
                metrics.map((m, i) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all duration-200 group">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        m.metricType === 'WEIGHT' ? 'bg-amber-50 text-amber-600' :
                        m.metricType === 'HEIGHT' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {m.metricType === 'WEIGHT' ? <Scale className="w-4 h-4" /> : <Ruler className="w-4 h-4" />}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 text-sm">
                          {METRIC_LABELS[m.metricType] || m.metricType}
                        </span>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                          Đo lúc: {new Date(m.measuredAt).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-900 bg-white border border-slate-100 px-3 py-1.5 rounded-xl shadow-sm">
                      {m.value} <span className="text-xs font-semibold text-slate-400 ml-0.5">{m.unit}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          <Button 
            className="w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl py-3 border-none flex items-center justify-center space-x-1.5 shadow-md shadow-teal-600/10 transition-all duration-200" 
            onClick={() => setShowMetricModal(true)}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Thêm chỉ số mới</span>
          </Button>
        </div>

        {/* Vaccination Card with list and working Add button */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                <Syringe className="w-5 h-5 text-teal-600" />
                <span>Lịch tiêm chủng phòng bệnh</span>
              </h2>
              <span className="text-xs bg-slate-100 text-slate-500 font-semibold px-2.5 py-1 rounded-full">
                {vaccinations.length} mũi tiêm
              </span>
            </div>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {vaccinations.length === 0 ? (
                <div className="text-center py-12 text-slate-400 border border-dashed rounded-xl">
                  <Syringe className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                  <p className="text-xs font-medium">Chưa có lịch tiêm chủng nào</p>
                  <p className="text-[10px] text-slate-400">Hãy thêm vắc-xin tiếp theo bé cần tiêm!</p>
                </div>
              ) : (
                vaccinations.map((v, i) => (
                  <div key={i} className="flex flex-col sm:flex-row justify-between sm:items-center p-4 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-all duration-200 gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1 pr-3">
                      <div className="font-semibold text-slate-800 text-sm truncate">{v.vaccineName}</div>
                      <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Hẹn: {new Date(v.scheduledDate).toLocaleDateString('vi-VN')}</span>
                        {v.actualDate && (
                          <span className="text-teal-600 font-bold ml-1">
                            (Tiêm ngày: {new Date(v.actualDate).toLocaleDateString('vi-VN')})
                          </span>
                        )}
                      </div>

                      {/* Collaborative dual confirmation labels */}
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className={`text-[9px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 border ${
                          v.patientConfirmed 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          <span>Mẹ:</span>
                          <span className="font-bold">{v.patientConfirmed ? 'Đã xác nhận ✓' : 'Chờ xác nhận'}</span>
                        </span>
                        <span className={`text-[9px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 border ${
                          v.doctorConfirmed 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          <span>Bác sĩ:</span>
                          <span className="font-bold">{v.doctorConfirmed ? 'Đã xác nhận ✓' : 'Chờ xác nhận'}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <span className={`text-[9px] font-extrabold px-2 py-1 rounded-full uppercase border ${
                        v.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                        v.status === 'OVERDUE' ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-teal-50 text-teal-600 border-teal-200'
                      }`}>
                        {v.status === 'COMPLETED' ? 'Đã tiêm' :
                         v.status === 'OVERDUE' ? 'Quá hạn' : 'Chờ tiêm'}
                      </span>
                      {v.status !== 'COMPLETED' && (
                        <>
                          {isPatient && !v.patientConfirmed && (
                            <button 
                              onClick={() => v.id && handleConfirmVaccination(v.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-600 hover:text-white text-teal-700 text-[10px] font-bold transition-all duration-200 flex items-center gap-1"
                              title="Mẹ xác nhận tiêm chủng"
                            >
                              <Check className="w-3 h-3" />
                              <span>Mẹ xác nhận</span>
                            </button>
                          )}
                          {isDoctor && !v.doctorConfirmed && (
                            <button 
                              onClick={() => v.id && handleConfirmVaccination(v.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-cyan-200 bg-cyan-50 hover:bg-cyan-600 hover:text-white text-cyan-700 text-[10px] font-bold transition-all duration-200 flex items-center gap-1"
                              title="Bác sĩ xác nhận tiêm chủng"
                            >
                              <Check className="w-3 h-3" />
                              <span>Bác sĩ xác nhận</span>
                            </button>
                          )}
                          {((isPatient && v.patientConfirmed) || (isDoctor && v.doctorConfirmed)) && (
                            <span className="text-[10px] text-slate-400 italic font-medium px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
                              Chờ bên kia xác nhận...
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          {isDoctor && (
            <Button 
              className="w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl py-3 border-none flex items-center justify-center space-x-1.5 shadow-md shadow-teal-600/10 transition-all duration-200" 
              onClick={() => setShowVaccineModal(true)}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Thêm lịch tiêm</span>
            </Button>
          )}
        </div>
      </div>

      {/* Modal 1: Add Health Metric */}
      {showMetricModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in scale-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center space-x-2 text-teal-700">
                <Activity className="w-5 h-5" />
                <h3 className="text-lg font-bold">Thêm chỉ số phát triển</h3>
              </div>
              <button 
                onClick={() => setShowMetricModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitMetric} className="p-6 space-y-4">
              {/* Metric Type Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Loại chỉ số</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleMetricTypeChange('WEIGHT')}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                      metricType === 'WEIGHT'
                        ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Cân nặng
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMetricTypeChange('HEIGHT')}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                      metricType === 'HEIGHT'
                        ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Chiều cao
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMetricTypeChange('HEAD_CIRCUMFERENCE')}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                      metricType === 'HEAD_CIRCUMFERENCE'
                        ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Vòng đầu
                  </button>
                </div>
              </div>

              {/* Value Input */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Giá trị đo</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Nhập số đo..."
                    value={metricValue}
                    onChange={(e) => setMetricValue(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-teal-500 focus:bg-white transition-all font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Đơn vị</label>
                  <input
                    type="text"
                    required
                    value={metricUnit}
                    onChange={(e) => setMetricUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-500 px-4 py-2.5 rounded-xl text-center focus:outline-none font-bold"
                  />
                </div>
              </div>

              {/* Date Input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Thời điểm đo</label>
                <input
                  type="datetime-local"
                  required
                  value={metricDate}
                  onChange={(e) => setMetricDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-teal-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowMetricModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-xl text-sm transition-all duration-200"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMetric}
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm transition-all duration-200 shadow-md shadow-teal-600/10 flex items-center justify-center"
                >
                  {isSubmittingMetric ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : 'Lưu chỉ số'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Vaccination */}
      {showVaccineModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in scale-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center space-x-2 text-teal-700">
                <Syringe className="w-5 h-5" />
                <h3 className="text-lg font-bold">Thêm lịch tiêm chủng</h3>
              </div>
              <button 
                onClick={() => setShowVaccineModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitVaccine} className="p-6 space-y-4">
              
              {/* Vaccine Name */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tên vắc xin</label>
                <input
                  type="text"
                  required
                  placeholder="Nhập tên vắc xin hoặc chọn bên dưới..."
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-teal-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              {/* Vaccine quick select pills */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Gợi ý tiêm nhanh</label>
                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto p-0.5 border border-slate-50 rounded-lg">
                  {VACCINE_SUGGESTIONS.map((vStr, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setVaccineName(vStr)}
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold border transition-all ${
                        vaccineName === vStr
                          ? 'bg-teal-500 border-teal-500 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      {vStr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scheduled Date */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ngày tiêm dự kiến</label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-teal-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowVaccineModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-xl text-sm transition-all duration-200"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingVaccine}
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm transition-all duration-200 shadow-md shadow-teal-600/10 flex items-center justify-center"
                >
                  {isSubmittingVaccine ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : 'Thêm lịch tiêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BabyCarePage;
