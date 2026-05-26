import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { User, Activity, Droplets, Scale, Clock, Baby, Ruler } from 'lucide-react';

interface Patient {
  id: number;
  fullName: string;
  user: {
    username: string;
    email: string;
    phoneNumber: string;
  };
}

interface BabyProfile {
  id: number;
  babyName: string;
  dateOfBirth: string;
  gender: string;
  patient: Patient; // The mother
}

interface Appointment {
  id: number;
  patient?: Patient;
  babyProfile?: BabyProfile;
}

export default function DoctorTracking() {
  const { username } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [isPediatrician, setIsPediatrician] = useState(false);

  // Mode 1: Maternal Patients (Obstetrician/Psychologist)
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Mode 2: Babies (Pediatrician)
  const [babies, setBabies] = useState<BabyProfile[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);
  const [selectedBaby, setSelectedBaby] = useState<BabyProfile | null>(null);

  // Chart data states
  const [activeTab, setActiveTab] = useState<'weight' | 'bp' | 'bloodsugar' | 'height' | 'head'>('weight');
  const [weightData, setWeightData] = useState<any[]>([]);
  const [bpData, setBpData] = useState<any[]>([]);
  const [bloodSugarData, setBloodSugarData] = useState<any[]>([]);
  const [heightData, setHeightData] = useState<any[]>([]);
  const [headData, setHeadData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDoctorAndTargetList() {
      try {
        setIsLoading(true);
        // 1. Fetch Doctor ID and Specialty by Username
        const docRes = await fetch(`/api/doctors/user/${username || 'doctor'}`);
        let doctorId = 1;
        let isPed = false;
        if (docRes.ok) {
          const docData = await docRes.json();
          doctorId = docData.id;
          isPed = docData.specialization === 'PEDIATRICIAN';
          setIsPediatrician(isPed);
          
          // Set appropriate default tab based on doctor specialty
          if (isPed) {
            setActiveTab('weight');
          } else {
            setActiveTab('weight');
          }
        }

        // 2. Fetch Doctor Appointments to extract unique patients or babies
        const appRes = await fetch(`/api/appointments/doctor/${doctorId}`);
        if (appRes.ok) {
          const appData: Appointment[] = await appRes.json();
          
          if (isPed) {
            // Pediatric mode: extract unique babies
            const babiesMap = new Map<number, BabyProfile>();
            appData.forEach(app => {
              if (app.babyProfile) {
                babiesMap.set(app.babyProfile.id, app.babyProfile);
              }
            });
            const uniqueBabies = Array.from(babiesMap.values());
            setBabies(uniqueBabies);

            if (uniqueBabies.length > 0) {
              setSelectedBabyId(uniqueBabies[0].id);
              setSelectedBaby(uniqueBabies[0]);
            }
          } else {
            // General/Maternal mode: extract unique patients (mothers)
            const patientsMap = new Map<number, Patient>();
            appData.forEach(app => {
              if (app.patient) {
                patientsMap.set(app.patient.id, app.patient);
              }
            });
            const uniquePatients = Array.from(patientsMap.values());
            setPatients(uniquePatients);

            if (uniquePatients.length > 0) {
              setSelectedPatientId(uniquePatients[0].id);
              setSelectedPatient(uniquePatients[0]);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching tracker data list:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDoctorAndTargetList();
  }, [username]);

  // Load metrics when selected patient or baby changes
  useEffect(() => {
    if (isPediatrician) {
      if (selectedBabyId === null) return;
      
      async function fetchBabyMetrics() {
        try {
          setMetricsLoading(true);
          const res = await fetch(`/api/baby-care/metrics/${selectedBabyId}`);
          if (res.ok) {
            const data = await res.json();
            
            // Format WEIGHT
            const formattedWeights = data
              .filter((m: any) => m.metricType === 'WEIGHT')
              .map((m: any) => ({
                date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
                weight: m.value
              }));

            // Format HEIGHT
            const formattedHeights = data
              .filter((m: any) => m.metricType === 'HEIGHT')
              .map((m: any) => ({
                date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
                height: m.value
              }));

            // Format HEAD_CIRCUMFERENCE
            const formattedHeads = data
              .filter((m: any) => m.metricType === 'HEAD_CIRCUMFERENCE')
              .map((m: any) => ({
                date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
                headCircumference: m.value
              }));

            setWeightData(formattedWeights);
            setHeightData(formattedHeights);
            setHeadData(formattedHeads);
          }
        } catch (err) {
          console.error('Error fetching baby metrics:', err);
        } finally {
          setMetricsLoading(false);
        }
      }

      const matchedBaby = babies.find(b => b.id === selectedBabyId);
      if (matchedBaby) setSelectedBaby(matchedBaby);

      fetchBabyMetrics();
    } else {
      if (selectedPatientId === null) return;
      
      async function fetchPatientMetrics() {
        try {
          setMetricsLoading(true);
          const [weightRes, systolicRes, diastolicRes, sugarRes] = await Promise.all([
            fetch(`/api/patient-metrics/patient/${selectedPatientId}/type/WEIGHT`),
            fetch(`/api/patient-metrics/patient/${selectedPatientId}/type/BP_SYSTOLIC`),
            fetch(`/api/patient-metrics/patient/${selectedPatientId}/type/BP_DIASTOLIC`),
            fetch(`/api/patient-metrics/patient/${selectedPatientId}/type/BLOOD_SUGAR`)
          ]);

          // Format WEIGHT
          let formattedWeights = [];
          if (weightRes.ok) {
            const wData = await weightRes.json();
            formattedWeights = wData.map((m: any) => ({
              date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
              weight: m.value
            }));
          }

          // Format Sugar
          let formattedSugar = [];
          if (sugarRes.ok) {
            const sData = await sugarRes.json();
            formattedSugar = sData.map((m: any) => ({
              date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
              bloodsugar: m.value
            }));
          }

          // Format Blood Pressure
          const bpMap: { [key: string]: { date: string, systolic?: number, diastolic?: number, timestamp: number } } = {};
          
          if (systolicRes.ok) {
            const sysData = await systolicRes.json();
            sysData.forEach((m: any) => {
              const dateTimeStr = new Date(m.measuredAt).toLocaleString('vi-VN', { 
                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
              });
              const dateShort = new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
              bpMap[dateTimeStr] = { 
                date: dateShort, 
                systolic: m.value,
                timestamp: new Date(m.measuredAt).getTime()
              };
            });
          }

          if (diastolicRes.ok) {
            const diaData = await diastolicRes.json();
            diaData.forEach((m: any) => {
              const dateTimeStr = new Date(m.measuredAt).toLocaleString('vi-VN', { 
                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
              });
              const dateShort = new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
              if (bpMap[dateTimeStr]) {
                bpMap[dateTimeStr].diastolic = m.value;
              } else {
                bpMap[dateTimeStr] = { 
                  date: dateShort, 
                  diastolic: m.value,
                  timestamp: new Date(m.measuredAt).getTime()
                };
              }
            });
          }

          const sortedBP = Object.values(bpMap).sort((a, b) => a.timestamp - b.timestamp);

          setWeightData(formattedWeights);
          setBpData(sortedBP);
          setBloodSugarData(formattedSugar);
        } catch (err) {
          console.error('Error fetching patient metrics:', err);
        } finally {
          setMetricsLoading(false);
        }
      }

      const matchedPatient = patients.find(p => p.id === selectedPatientId);
      if (matchedPatient) setSelectedPatient(matchedPatient);

      fetchPatientMetrics();
    }
  }, [selectedPatientId, selectedBabyId, patients, babies, isPediatrician]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 font-display">
          {isPediatrician ? "Biểu đồ Theo dõi Chỉ số của Bé" : "Biểu đồ Theo dõi Chỉ số của Mẹ"}
        </h2>
        <p className="text-sm text-slate-500">
          {isPediatrician 
            ? "Xem trực quan xu hướng phát triển thể chất của bé (Cân nặng, chiều cao, vòng đầu) đo tại nhà để đánh giá tăng trưởng lâm sàng định kỳ."
            : "Xem trực quan xu hướng huyết áp, đường huyết và cân nặng đo tại nhà của mẹ bầu để chẩn đoán sớm nguy cơ."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Left Side: Patient/Baby Selector */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 h-fit space-y-4">
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider pb-2 border-b">
            {isPediatrician ? "Danh sách Em bé" : "Danh sách Mẹ bầu"}
          </h3>
          
          {isPediatrician ? (
            babies.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Không có em bé nào liên kết.</p>
            ) : (
              <div className="space-y-1 max-h-[350px] overflow-y-auto pr-1">
                {babies.map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBabyId(b.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2.5 ${
                      selectedBabyId === b.id
                        ? 'bg-teal-50 text-teal-700 shadow-sm border-l-4 border-teal-500'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-teal-600'
                    }`}
                  >
                    <Baby className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <div className="truncate flex-1">
                      <p className="font-bold truncate">{b.babyName}</p>
                      <p className="text-[10px] text-slate-400 truncate">Mẹ: {b.patient?.fullName || 'N/A'}</p>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : (
            patients.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Không có mẹ bầu nào liên kết.</p>
            ) : (
              <div className="space-y-1 max-h-[350px] overflow-y-auto pr-1">
                {patients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPatientId(p.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2.5 ${
                      selectedPatientId === p.id
                        ? 'bg-teal-50 text-teal-700 shadow-sm border-l-4 border-teal-500'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-teal-600'
                    }`}
                  >
                    <User className="w-4 h-4 text-pink-500 flex-shrink-0" />
                    <span className="truncate">{p.fullName}</span>
                  </button>
                ))}
              </div>
            )
          )}
        </div>

        {/* Right Side: Charts and Details */}
        <div className="md:col-span-3 space-y-6">
          {isPediatrician ? (
            selectedBaby && (
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-4">
                {/* Baby Info Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <Baby className="w-5 h-5 text-teal-500" />
                      <span>{selectedBaby.babyName}</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Mã em bé: #{selectedBaby.id}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 font-medium">
                    <span>Mẹ: <strong className="text-slate-700">{selectedBaby.patient?.fullName || 'N/A'}</strong></span>
                    <span>Giới tính: <strong className="text-slate-700">{selectedBaby.gender === 'MALE' ? 'Bé trai 👦' : 'Bé gái 👧'}</strong></span>
                    <span>Ngày sinh: <strong className="text-slate-700">{new Date(selectedBaby.dateOfBirth).toLocaleDateString('vi-VN')}</strong></span>
                  </div>
                </div>

                {/* Baby Chart Tabs */}
                <div className="flex space-x-2 border-b border-slate-100 pb-2">
                  {[
                    { key: 'weight', label: 'Cân nặng của bé', icon: <Scale className="w-4 h-4" /> },
                    { key: 'height', label: 'Chiều cao của bé', icon: <Ruler className="w-4 h-4" /> },
                    { key: 'head', label: 'Vòng đầu của bé', icon: <Activity className="w-4 h-4" /> },
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`flex items-center space-x-1.5 px-4 py-2 font-semibold text-sm rounded-lg transition-colors ${
                        activeTab === tab.key
                          ? 'bg-teal-50 text-teal-700 shadow-sm'
                          : 'text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Baby Chart Visualizer */}
                <div className="h-[350px] w-full flex items-center justify-center pt-4">
                  {metricsLoading ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
                  ) : activeTab === 'weight' ? (
                    weightData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weightData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={['dataMin - 1', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="weight" name="Cân nặng (kg)" stroke="#fb7185" strokeWidth={3} dot={{r: 5, fill: '#fb7185', strokeWidth: 1.5, stroke: '#fff'}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Scale className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số cân nặng</p>
                        <p className="text-xs text-slate-400 mt-1">Phụ huynh chưa ghi nhận chỉ số cân nặng của bé tại nhà.</p>
                      </div>
                    )
                  ) : activeTab === 'height' ? (
                    heightData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={heightData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={['dataMin - 3', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="height" name="Chiều cao (cm)" stroke="#3b82f6" strokeWidth={3} dot={{r: 5, fill: '#3b82f6', strokeWidth: 1.5, stroke: '#fff'}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Ruler className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số chiều cao</p>
                        <p className="text-xs text-slate-400 mt-1">Phụ huynh chưa ghi nhận chỉ số chiều cao của bé tại nhà.</p>
                      </div>
                    )
                  ) : (
                    headData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={headData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={['dataMin - 1', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="headCircumference" name="Vòng đầu (cm)" stroke="#8b5cf6" strokeWidth={3} dot={{r: 5, fill: '#8b5cf6', strokeWidth: 1.5, stroke: '#fff'}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Activity className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số vòng đầu</p>
                        <p className="text-xs text-slate-400 mt-1">Phụ huynh chưa ghi nhận chỉ số vòng đầu của bé tại nhà.</p>
                      </div>
                    )
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center space-x-2 text-xs text-teal-700 bg-teal-50 rounded-lg p-3">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>Ràng buộc LM-07: Tất cả các chỉ số của Bé sơ sinh trên đều được dán nhãn là **"Dữ liệu tự đo tại nhà"** do phụ huynh báo cáo, dùng cho chẩn đoán lâm sàng của Bác sĩ khoa nhi.</span>
                </div>
              </div>
            )
          ) : (
            selectedPatient && (
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-4">
                {/* Patient Contact Info */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{selectedPatient.fullName}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Mã bệnh nhân: #{selectedPatient.id}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 font-medium">
                    <span>SĐT: <strong className="text-slate-700">{selectedPatient.user?.phoneNumber || 'N/A'}</strong></span>
                    <span>Email: <strong className="text-slate-700">{selectedPatient.user?.email || 'N/A'}</strong></span>
                  </div>
                </div>

                {/* Chart Tabs */}
                <div className="flex space-x-2 border-b border-slate-100 pb-2">
                  {[
                    { key: 'weight', label: 'Cân nặng', icon: <Scale className="w-4 h-4" /> },
                    { key: 'bp', label: 'Huyết áp', icon: <Activity className="w-4 h-4" /> },
                    { key: 'bloodsugar', label: 'Đường huyết', icon: <Droplets className="w-4 h-4" /> },
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`flex items-center space-x-1.5 px-4 py-2 font-semibold text-sm rounded-lg transition-colors ${
                        activeTab === tab.key
                          ? 'bg-teal-50 text-teal-700 shadow-sm'
                          : 'text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Chart Visualizer */}
                <div className="h-[350px] w-full flex items-center justify-center pt-4">
                  {metricsLoading ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
                  ) : activeTab === 'weight' ? (
                    weightData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weightData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={['dataMin - 2', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="weight" name="Cân nặng (kg)" stroke="#ec4899" strokeWidth={3} dot={{r: 5, fill: '#ec4899', strokeWidth: 1.5, stroke: '#fff'}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Scale className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số cân nặng</p>
                        <p className="text-xs text-slate-400 mt-1">Mẹ chưa ghi nhận chỉ số cân nặng tự đo tại nhà.</p>
                      </div>
                    )
                  ) : activeTab === 'bp' ? (
                    bpData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={bpData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={[50, 150]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Legend iconType="circle" wrapperStyle={{paddingTop: '15px'}} />
                          <Line type="monotone" dataKey="systolic" name="Tâm thu (mmHg)" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} />
                          <Line type="monotone" dataKey="diastolic" name="Tâm trương (mmHg)" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Activity className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số huyết áp</p>
                        <p className="text-xs text-slate-400 mt-1">Mẹ chưa ghi nhận chỉ số huyết áp tự đo tại nhà.</p>
                      </div>
                    )
                  ) : (
                    bloodSugarData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={bloodSugarData} margin={{ top: 10, right: 30, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                          <YAxis domain={['dataMin - 1', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="bloodsugar" name="Đường huyết (mmol/L)" stroke="#10b981" strokeWidth={3} dot={{r: 5, fill: '#10b981', strokeWidth: 1.5, stroke: '#fff'}} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 p-8">
                        <Droplets className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Chưa có chỉ số đường huyết</p>
                        <p className="text-xs text-slate-400 mt-1">Mẹ chưa ghi nhận chỉ số đường huyết tự đo tại nhà.</p>
                      </div>
                    )
                  )}
                </div>
                
                <div className="pt-4 border-t border-slate-100 flex items-center space-x-2 text-xs text-amber-600 bg-amber-50 rounded-lg p-3">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>Ràng buộc LM-07: Tất cả các chỉ số trên đều được dán nhãn là **"Dữ liệu tự đo tại nhà"** do bệnh nhân tự báo cáo, chỉ dùng cho mục đích tham khảo lâm sàng ban đầu.</span>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
