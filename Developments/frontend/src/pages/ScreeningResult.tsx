import { useLocation, useNavigate, Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { AlertCircle, CheckCircle2, AlertTriangle, ArrowRight, Home, Save } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState } from "react";

export default function ScreeningResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, username } = useAuth();
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

  // Nhận dữ liệu từ ScreeningWizard truyền qua state
  const state = location.state as { triageLevel: string, category: string, riskCount: number };

  if (!state) {
    // Nếu truy cập trực tiếp URL không qua Wizard, đưa về trang chủ
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 flex-col">
        <h1 className="text-2xl font-bold mb-4">Không tìm thấy kết quả đánh giá</h1>
        <Button onClick={() => navigate("/")}>Về trang chủ</Button>
      </div>
    );
  }

  const { triageLevel, riskCount } = state;

  useEffect(() => {
    if (isAuthenticated && username && saveStatus === "idle") {
      setSaveStatus("saving");
      
      const summaryKey = username ? `recentScreeningSummary_${username}` : "recentScreeningSummary_guest";
      const historyKey = username ? `recentScreeningHistory_${username}` : "recentScreeningHistory_guest";
      
      const summary = localStorage.getItem(summaryKey);
      const chatHistory = localStorage.getItem(historyKey);

      fetch('/api/screening/save-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          triageLevel,
          chatHistory,
          summary
        })
      })
      .then(res => res.ok ? setSaveStatus("success") : setSaveStatus("error"))
      .catch(() => setSaveStatus("error"));
    }
  }, [isAuthenticated, username, saveStatus, triageLevel]);

  let resultConfig = {
    icon: CheckCircle2,
    color: "text-green-500",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    title: "Sức khỏe ổn định",
    message: "Tuyệt vời! Hiện tại bạn không có dấu hiệu rủi ro nghiêm trọng nào. Hãy tiếp tục duy trì lối sống lành mạnh và chế độ dinh dưỡng hợp lý.",
    actionText: "Tiếp tục theo dõi",
    actionLink: "/dashboard" // Tương lai có thể đổi
  };

  if (triageLevel === "YELLOW") {
    resultConfig = {
      icon: AlertTriangle,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      title: "Cần theo dõi y tế",
      message: `Bạn đang có ${riskCount} dấu hiệu cần lưu ý. Mặc dù không quá khẩn cấp, nhưng bạn nên sắp xếp thời gian gặp bác sĩ để được kiểm tra kỹ hơn.`,
      actionText: "Đặt lịch khám ngay",
      actionLink: "/booking"
    };
  } else if (triageLevel === "RED") {
    resultConfig = {
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      title: "Rủi ro cao - Cần khám gấp",
      message: `Bạn đang có nhiều dấu hiệu nguy hiểm (${riskCount} dấu hiệu). Đừng chủ quan, hãy liên hệ cơ sở y tế hoặc đặt lịch khám với bác sĩ chuyên khoa ngay lập tức!`,
      actionText: "Đặt lịch khám ngay",
      actionLink: "/booking"
    };
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden text-center mt-6">
        <div className={`${resultConfig.bgColor} p-10 border-b ${resultConfig.borderColor} flex flex-col items-center justify-center`}>
          <div className={`w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 shadow-sm border`}>
            <resultConfig.icon className={`w-12 h-12 ${resultConfig.color}`} />
          </div>
          <h1 className={`text-3xl font-bold ${resultConfig.color}`}>
            {resultConfig.title}
          </h1>
        </div>

        <div className="p-10">
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            {resultConfig.message}
          </p>

          {!isAuthenticated && (
            <div className="bg-pink-50/50 text-pink-800 text-sm p-4 rounded-xl mb-8 flex items-start text-left border border-pink-100">
              <Save className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-pink-600" />
              <div>
                <p className="font-semibold mb-1">Lưu trữ kết quả?</p>
                <p className="text-pink-700/80">Đăng nhập hoặc tạo tài khoản để tự động lưu lại lịch sử đánh giá này vào hồ sơ sức khỏe của bạn.</p>
                <Link to="/login" className="font-bold underline mt-2 block text-pink-600 hover:text-pink-700">Đăng nhập ngay</Link>
              </div>
            </div>
          )}
          {saveStatus === "success" && (
            <div className="bg-green-50 text-green-700 text-sm p-3 rounded-xl mb-8 flex items-center justify-center border border-green-100">
              <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" /> Đã lưu kết quả khảo sát sức khỏe thành công!
            </div>
          )}

          <div className="space-y-4">
            <Button size="lg" className="w-full h-14 text-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-md shadow-pink-200" onClick={(e) => {
              e.preventDefault();
              if (resultConfig.actionLink === "/booking" && !isAuthenticated) {
                navigate("/login", { state: { from: { pathname: "/booking" } } });
              } else {
                navigate(resultConfig.actionLink);
              }
            }}>
              {resultConfig.actionText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <Button variant="outline" size="lg" className="w-full h-14 border-pink-100 text-pink-600 hover:bg-pink-50" asChild>
              <Link to="/dashboard">
                <Home className="mr-2 h-5 w-5" />
                Về trang cá nhân
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
