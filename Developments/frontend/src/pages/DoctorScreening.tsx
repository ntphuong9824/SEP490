import { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle, MessageSquare, Clock, ArrowRight, X } from 'lucide-react';

interface Patient {
  id: number;
  fullName: string;
  user: {
    username: string;
    phoneNumber: string;
  };
}

interface ScreeningSession {
  id: number;
  triageLevel: 'GREEN' | 'YELLOW' | 'RED';
  summary: string;
  chatHistory: string;
  createdAt: string;
  patient: Patient;
}

export default function DoctorScreening() {
  const [sessions, setSessions] = useState<ScreeningSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ScreeningSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'RED' | 'YELLOW' | 'GREEN'>('ALL');

  async function fetchSessions() {
    try {
      setIsLoading(true);
      const res = await fetch('/api/screening/sessions');
      if (res.ok) {
        const data = await res.json();
        // Sort descending by id or date to show latest first
        data.sort((a: any, b: any) => b.id - a.id);
        setSessions(data);
      }
    } catch (err) {
      console.error('Error fetching screening sessions:', err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSessions();
  }, []);

  const filteredSessions = sessions.filter(s => {
    if (filter === 'ALL') return true;
    return s.triageLevel === filter;
  });

  // Try to parse the chat history safely
  const renderChatHistory = (chatHistoryStr: string) => {
    if (!chatHistoryStr) return <p className="text-slate-400 italic">Không có lịch sử trò chuyện.</p>;
    
    try {
      // Check if it's a JSON array
      const parsed = JSON.parse(chatHistoryStr);
      if (Array.isArray(parsed)) {
        return (
          <div className="space-y-4 max-h-[400px] overflow-y-auto p-4 bg-slate-50 rounded-xl">
            {parsed.map((msg: any, index: number) => {
              // Standard message properties like sender/role or text/parts
              const isUser = msg.sender === 'user' || msg.role === 'user';
              const text = msg.text || (msg.parts && msg.parts[0]?.text) || msg.message || JSON.stringify(msg);
              
              return (
                <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm shadow-sm ${
                    isUser
                      ? 'bg-teal-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}>
                    <p className="font-semibold text-[10px] opacity-75 mb-0.5">
                      {isUser ? 'Mẹ bầu' : 'HolaBaby AI'}
                    </p>
                    <p className="whitespace-pre-wrap">{text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }
    } catch (e) {
      // Not a JSON or format differs, render as text
    }

    // Render as plain preformatted text
    return (
      <div className="bg-slate-50 border p-4 rounded-xl max-h-[400px] overflow-y-auto">
        <pre className="text-sm font-sans text-slate-700 whitespace-pre-wrap leading-relaxed">{chatHistoryStr}</pre>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 font-display">Cảnh báo Phân tầng Nguy cơ (AI Triage)</h2>
        <p className="text-sm text-slate-500">Giám sát các phiên tư vấn sức khỏe của các mẹ bầu với Trợ lý HolaBaby AI để can thiệp kịp thời.</p>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 border-b pb-4">
        {[
          { key: 'ALL', label: 'Tất cả phiên' },
          { key: 'RED', label: 'Nguy cơ ĐỎ (Cấp cứu)', color: 'text-red-600 bg-red-50 hover:bg-red-100 border-red-200' },
          { key: 'YELLOW', label: 'Nguy cơ VÀNG (Cần khám)', color: 'text-amber-600 bg-amber-50 hover:bg-amber-100 border-amber-200' },
          { key: 'GREEN', label: 'Nguy cơ XANH (An toàn)', color: 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border-emerald-200' },
        ].map(btn => (
          <button
            key={btn.key}
            onClick={() => setFilter(btn.key as any)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 ${
              filter === btn.key
                ? btn.key === 'ALL'
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-800 text-white border-slate-800 shadow-sm'
                : btn.color || 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-500"></div>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400">
          <MessageSquare className="w-16 h-16 text-teal-100 mx-auto mb-4" />
          <p className="font-semibold text-lg text-slate-700 mb-1">Không tìm thấy phiên sàng lọc</p>
          <p className="text-sm">Không có cuộc tư vấn nào có cấp độ nguy cơ tương ứng.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sessions List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredSessions.map(session => (
              <div
                key={session.id}
                onClick={() => setSelectedSession(session)}
                className={`bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                  selectedSession?.id === session.id
                    ? 'border-teal-500 ring-1 ring-teal-500/50 bg-teal-50/10'
                    : 'border-slate-100'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-slate-800 text-base">{session.patient?.fullName || 'Mẹ bầu'}</span>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                      session.triageLevel === 'RED'
                        ? 'bg-red-100 text-red-700'
                        : session.triageLevel === 'YELLOW'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {session.triageLevel === 'RED' ? 'ĐỎ' : session.triageLevel === 'YELLOW' ? 'VÀNG' : 'XANH'}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-500 italic line-clamp-2">
                    "{session.summary || 'Không có tóm tắt tự động...'}"
                  </p>
                  
                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Phiên khám: {new Date(session.createdAt || new Date()).toLocaleString('vi-VN')}</span>
                  </div>
                </div>
                
                <div className="flex items-center text-teal-600 font-semibold text-xs gap-1 border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto justify-end">
                  <span>Chi tiết cuộc trò chuyện</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>

          {/* Chat Viewer / Right Side Panel */}
          <div className="lg:col-span-1">
            {selectedSession ? (
              <div className="bg-white rounded-xl border border-slate-100 shadow-md p-6 space-y-6 sticky top-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{selectedSession.patient?.fullName}</h3>
                    <p className="text-xs text-slate-400">SĐT: {selectedSession.patient?.user?.phoneNumber || 'N/A'}</p>
                  </div>
                  <button
                    onClick={() => setSelectedSession(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className={`p-4 rounded-xl border flex items-start space-x-3 text-xs leading-relaxed ${
                  selectedSession.triageLevel === 'RED'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : selectedSession.triageLevel === 'YELLOW'
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  {selectedSession.triageLevel === 'RED' ? (
                    <ShieldAlert className="w-5 h-5 mt-0.5 flex-shrink-0 text-red-600" />
                  ) : selectedSession.triageLevel === 'YELLOW' ? (
                    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-emerald-600" />
                  )}
                  <div>
                    <p className="font-bold uppercase tracking-wider mb-1">
                      KẾT LUẬN TRIAGE: {selectedSession.triageLevel === 'RED' ? 'CẤP CỨU KHẨN CẤP' : selectedSession.triageLevel === 'YELLOW' ? 'CẦN THEO DÕI Y TẾ' : 'AN TOÀN'}
                    </p>
                    <p className="font-medium">
                      {selectedSession.triageLevel === 'RED'
                        ? 'Bệnh nhân có triệu chứng nghiêm trọng. HolaBaby AI đã tư vấn gọi 115 hoặc di chuyển đến bệnh viện sản phụ khoa gần nhất ngay lập tức.'
                        : selectedSession.triageLevel === 'YELLOW'
                        ? 'Bệnh nhân có dấu hiệu cảnh báo cần chú ý. HolaBaby AI đã tư vấn đặt lịch hẹn với bác sĩ sớm nhất để được kiểm tra trực tiếp.'
                        : 'Không phát hiện bất kỳ triệu chứng bất thường nguy hiểm nào.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">Tóm tắt tư vấn của AI:</h4>
                  <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-700 leading-relaxed italic border border-slate-100">
                    "{selectedSession.summary || 'Không có tóm tắt tự động.'}"
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">Chi tiết đối thoại:</h4>
                  {renderChatHistory(selectedSession.chatHistory)}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400 sticky top-6">
                <MessageSquare className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="font-semibold text-sm text-slate-600 mb-1">Chưa chọn cuộc trò chuyện</p>
                <p className="text-xs">Bấm chọn một phiên sàng lọc ở danh sách bên trái để xem đầy đủ chi tiết cuộc trò chuyện đối thoại và kết luận của AI.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
