import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Activity, Droplets, Scale, Save, Check, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const HealthTracking = () => {
  const { username } = useAuth();
  const [patient, setPatient] = useState<any>(null);
  
  const [activeTab, setActiveTab] = useState<'weight' | 'bp'>('weight');
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form input states
  const [weightInput, setWeightInput] = useState('');
  const [systolicInput, setSystolicInput] = useState('');
  const [diastolicInput, setDiastolicInput] = useState('');
  const [bloodSugarInput, setBloodSugarInput] = useState('');

  // Chart data states
  const [weightData, setWeightData] = useState<any[]>([]);
  const [bpData, setBpData] = useState<any[]>([]);

  const fetchMetrics = async (patientId: number) => {
    try {
      const [weightRes, systolicRes, diastolicRes] = await Promise.all([
        api.get(`/patient-metrics/patient/${patientId}/type/WEIGHT`),
        api.get(`/patient-metrics/patient/${patientId}/type/BP_SYSTOLIC`),
        api.get(`/patient-metrics/patient/${patientId}/type/BP_DIASTOLIC`)
      ]);

      // Format weights
      const formattedWeights = weightRes.data.map((m: any) => ({
        date: new Date(m.measuredAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
        weight: m.value
      }));

      // Format blood pressure
      const bpMap: { [key: string]: { date: string, systolic?: number, diastolic?: number, timestamp: number } } = {};
      
      systolicRes.data.forEach((m: any) => {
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

      diastolicRes.data.forEach((m: any) => {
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

      // Sort chronological
      const sortedBP = Object.values(bpMap).sort((a, b) => a.timestamp - b.timestamp);

      setWeightData(formattedWeights);
      setBpData(sortedBP);
    } catch (err) {
      console.error("Lỗi khi tải chỉ số sức khỏe:", err);
      setError("Không thể tải chỉ số sức khỏe. Vui lòng thử lại sau.");
    }
  };

  useEffect(() => {
    if (username) {
      setIsLoading(true);
      api.get(`/patients/user/${username}`)
        .then(res => {
          setPatient(res.data);
          return fetchMetrics(res.data.id);
        })
        .then(() => {
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Lỗi khi tải thông tin bệnh nhân:", err);
          setError("Không thể tìm thấy thông tin hồ sơ bệnh nhân.");
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [username]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      const now = new Date().toISOString().slice(0, 19);
      const promises = [];

      // Save weight if present
      if (weightInput) {
        promises.push(api.post('/patient-metrics', {
          patientId: patient.id,
          metricType: 'WEIGHT',
          value: parseFloat(weightInput),
          unit: 'kg',
          measuredAt: now
        }));
      }
      
      // Save BP if present
      if (systolicInput && diastolicInput) {
        promises.push(api.post('/patient-metrics', {
          patientId: patient.id,
          metricType: 'BP_SYSTOLIC',
          value: parseFloat(systolicInput),
          unit: 'mmHg',
          measuredAt: now
        }));
        promises.push(api.post('/patient-metrics', {
          patientId: patient.id,
          metricType: 'BP_DIASTOLIC',
          value: parseFloat(diastolicInput),
          unit: 'mmHg',
          measuredAt: now
        }));
      }

      // Save blood sugar if present
      if (bloodSugarInput) {
        promises.push(api.post('/patient-metrics', {
          patientId: patient.id,
          metricType: 'BLOOD_SUGAR',
          value: parseFloat(bloodSugarInput),
          unit: 'mmol/L',
          measuredAt: now
        }));
      }

      if (promises.length === 0) {
        setError("Vui lòng nhập ít nhất một chỉ số để lưu.");
        setIsSubmitting(false);
        return;
      }

      await Promise.all(promises);
      
      setSaved(true);
      // Clear inputs
      setWeightInput('');
      setSystolicInput('');
      setDiastolicInput('');
      setBloodSugarInput('');
      
      // Refresh data
      await fetchMetrics(patient.id);
      
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Lỗi khi lưu chỉ số:", err);
      setError("Đã xảy ra lỗi khi lưu thông tin chỉ số. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-pink-600 animate-spin" />
        <p className="text-gray-500 font-medium">Đang tải dữ liệu theo dõi sức khỏe...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Theo dõi sức khỏe mẹ bầu</h2>
          <p className="text-gray-500 mt-1">
            Mẹ: <span className="font-semibold text-gray-700">{patient?.fullName || "Chưa cập nhật"}</span> | Ghi chép các chỉ số tại nhà để bác sĩ có thêm dữ liệu đánh giá.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3 text-red-800">
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Save className="w-5 h-5 text-pink-500 mr-2" /> Nhập chỉ số hôm nay
          </h3>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cân nặng (kg)</label>
              <div className="relative">
                <Scale className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="number" 
                  step="0.1" 
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="pl-10 w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors"
                  placeholder="Ví dụ: 55.5"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">H.Áp Tâm thu</label>
                <div className="relative">
                  <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    type="number" 
                    value={systolicInput}
                    onChange={(e) => setSystolicInput(e.target.value)}
                    className="pl-9 w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors"
                    placeholder="120"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">H.Áp Tâm trương</label>
                <div className="relative">
                  <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    type="number" 
                    value={diastolicInput}
                    onChange={(e) => setDiastolicInput(e.target.value)}
                    className="pl-9 w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors"
                    placeholder="80"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Đường huyết (mmol/L)</label>
              <div className="relative">
                <Droplets className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="number" 
                  step="0.1" 
                  value={bloodSugarInput}
                  onChange={(e) => setBloodSugarInput(e.target.value)}
                  className="pl-10 w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors"
                  placeholder="Lúc đói hoặc sau ăn..."
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 ${
                saved ? 'bg-green-500 text-white' : 'bg-pink-600 hover:bg-pink-700 text-white'
              } disabled:opacity-50`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : saved ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Đã lưu thành công!</span>
                </>
              ) : (
                <span>Lưu thông tin</span>
              )}
            </button>
          </form>
        </div>

        {/* Charts */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex space-x-2 mb-6 border-b border-gray-100 pb-2">
            <button
              onClick={() => setActiveTab('weight')}
              className={`px-4 py-2 font-medium rounded-lg transition-colors ${
                activeTab === 'weight' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Biểu đồ Cân nặng
            </button>
            <button
              onClick={() => setActiveTab('bp')}
              className={`px-4 py-2 font-medium rounded-lg transition-colors ${
                activeTab === 'bp' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Biểu đồ Huyết áp
            </button>
          </div>

          <div className="h-[300px] w-full flex items-center justify-center">
            {activeTab === 'weight' ? (
              weightData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                    <YAxis domain={['dataMin - 2', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="weight" name="Cân nặng (kg)" stroke="#ec4899" strokeWidth={3} dot={{r: 6, fill: '#ec4899', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-gray-400 p-8">
                  <Scale className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>Mẹ chưa nhập chỉ số cân nặng nào.</p>
                  <p className="text-xs text-gray-400 mt-1">Hãy nhập cân nặng hôm nay ở bảng bên trái để bắt đầu vẽ biểu đồ nhé!</p>
                </div>
              )
            ) : (
              bpData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bpData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                    <YAxis domain={[50, 150]} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}}/>
                    <Line type="monotone" dataKey="systolic" name="Tâm thu (mmHg)" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} />
                    <Line type="monotone" dataKey="diastolic" name="Tâm trương (mmHg)" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-gray-400 p-8">
                  <Activity className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>Mẹ chưa nhập chỉ số huyết áp nào.</p>
                  <p className="text-xs text-gray-400 mt-1">Hãy nhập huyết áp hôm nay ở bảng bên trái để bắt đầu vẽ biểu đồ nhé!</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthTracking;
