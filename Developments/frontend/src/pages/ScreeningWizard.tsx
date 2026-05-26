import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ArrowLeft, Send, Sparkles, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { useAuth } from "../contexts/AuthContext";

interface ChatMessage {
  role: "assistant" | "user";
  content: string;
  options?: string[];
}

export default function ScreeningWizard() {
  const navigate = useNavigate();
  const { username } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState<{triageLevel: string, riskCount: number} | null>(null);
  const [showInput, setShowInput] = useState(false); // Controls whether to show text input
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial Question
    const welcomeMessage = "Xin chào, tôi là trợ lý y tế CareBridge. Mẹ đang muốn tư vấn về sức khỏe thai kỳ, sức khỏe sau sinh hay sức khỏe của bé sơ sinh ạ?";
    setMessages([{ 
      role: "assistant", 
      content: welcomeMessage,
      options: ["Sức khỏe thai kỳ", "Sức khỏe sau sinh", "Sức khỏe sơ sinh"]
    }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, showInput]);

  const handleOptionClick = (option: string) => {
    if (option === "Thử lại") {
      if (messages.length > 1) {
        const userMessages = messages.filter(m => m.role === "user");
        if (userMessages.length > 0) {
          const lastUserMsg = userMessages[userMessages.length - 1].content;
          setMessages(prev => prev.slice(0, -1));
          processUserMessage(lastUserMsg);
          return;
        }
      }
      processUserMessage("Bắt đầu lại");
      return;
    }

    if (option === "Khác" || option.includes("Khác")) {
      setShowInput(true);
      return;
    }
    
    setShowInput(false);
    processUserMessage(option);
  };

  const handleSendText = () => {
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput("");
    setShowInput(false);
    processUserMessage(text);
  };

  const processUserMessage = async (userText: string) => {
    const newMessages: ChatMessage[] = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    
    // Check hardcoded flow for question 2 (Postpartum specific)
    if (newMessages.length === 2 && userText === "Sức khỏe sau sinh") {
       setMessages(prev => [...prev, {
         role: "assistant",
         content: "Mẹ muốn tư vấn về sức khoẻ sinh lý hay tâm lý?",
         options: ["Sinh lý", "Tâm lý"]
       }]);
       return;
    }

    // Otherwise, call AI
    setIsLoading(true);

    try {
      // Create a clean history array without the options field for the AI
      const historyForAi = newMessages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await fetch('/api/screening/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: "GENERAL", history: historyForAi })
      });

      if (!response.ok) throw new Error("API Error");
      
      const data = await response.json();
      const aiReplyRaw = data.reply as string;
      
      try {
        // Parse the JSON from the AI
        // Ensure we extract JSON if the AI wrapped it in markdown code blocks like ```json ... ```
        const jsonStr = aiReplyRaw.replace(/```json/g, "").replace(/```/g, "").trim();
        const aiData = JSON.parse(jsonStr);
        
        let triageLevel = null;
        if (aiData.result === "RED") triageLevel = "RED";
        else if (aiData.result === "YELLOW") triageLevel = "YELLOW";
        else if (aiData.result === "GREEN") triageLevel = "GREEN";

        if (triageLevel) {
          setIsFinished(true);
          const riskCount = triageLevel === "RED" ? 3 : (triageLevel === "YELLOW" ? 1 : 0);
          setResult({ triageLevel, riskCount });

          // Lưu vào localStorage
          const summaryKey = username ? `recentScreeningSummary_${username}` : "recentScreeningSummary_guest";
          const historyKey = username ? `recentScreeningHistory_${username}` : "recentScreeningHistory_guest";
          
          if (aiData.detected_issues && Array.isArray(aiData.detected_issues) && aiData.detected_issues.length > 0) {
            const summaryText = "Kết quả khảo sát AI: Bệnh nhân có dấu hiệu " + aiData.detected_issues.join(", ") + ".";
            localStorage.setItem(summaryKey, summaryText);
          } else {
            localStorage.setItem(summaryKey, "Kết quả khảo sát AI: Bệnh nhân không có triệu chứng bất thường rõ rệt.");
          }
          
          const finalHistory = [...newMessages, { role: "assistant", content: aiData.reply }];
          localStorage.setItem(historyKey, JSON.stringify(finalHistory));
        }

        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: aiData.reply, 
          options: triageLevel ? [] : (aiData.options || []) 
        }]);
        
      } catch (parseError) {
        console.error("Failed to parse AI JSON:", aiReplyRaw);
        setMessages(prev => [...prev, { role: "assistant", content: "Đã có lỗi phân tích dữ liệu từ AI. Mẹ vui lòng thử lại nhé.", options: ["Thử lại"] }]);
      }
      
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: "assistant", content: "Xin lỗi, đã có lỗi kết nối. Vui lòng thử lại sau.", options: ["Thử lại"] }]);
    } finally {
      setIsLoading(false);
    }
  };

  const finishScreening = () => {
    if (result) {
      navigate("/screening/result/guest", {
        state: {
          triageLevel: result.triageLevel,
          category: "GENERAL",
          riskCount: result.riskCount
        }
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[72vh]">
        
        {/* Header */}
        <div className="bg-pink-50/50 px-6 py-4 border-b border-pink-100 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-pink-100">
              <Sparkles className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 leading-tight">Chuyên gia Y tế AI HolaBaby</h3>
              <p className="text-xs text-pink-600 font-medium flex items-center mt-0.5">
                <Sparkles className="w-3 h-3 mr-1" /> Trợ lý ảo AI CareBridge
              </p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
          <div className="text-center text-xs text-slate-400 mb-4 bg-gray-100 py-1.5 px-4 rounded-full w-max mx-auto">
            Hội thoại phân tích triệu chứng tự động dựa trên WHO-WOICE
          </div>

          {messages.map((msg, index) => (
            <div key={index} className={`flex flex-col space-y-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
              <div className={`flex items-end space-x-3 ${msg.role === "user" ? "flex-row-reverse space-x-reverse" : "flex-row"}`}>
                
                {msg.role === "assistant" && (
                  <Avatar className="w-8 h-8 shrink-0 mb-1 border border-pink-100 shadow-sm">
                    <AvatarFallback className="bg-pink-50 text-pink-600">
                      <Sparkles className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div 
                  className={`max-w-[80%] rounded-2xl px-5 py-3.5 shadow-sm text-[15px] leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-pink-600 text-white rounded-br-sm font-medium" 
                      : "bg-white text-gray-700 border border-gray-100 rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "user" && (
                  <Avatar className="w-8 h-8 shrink-0 mb-1 border border-pink-100 shadow-sm">
                    <AvatarFallback className="bg-pink-50 text-pink-600 font-semibold">
                      Me
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
              
              {/* Options rendering for the LAST message only if it's from assistant */}
              {msg.role === "assistant" && msg.options && msg.options.length > 0 && index === messages.length - 1 && !isLoading && (
                <div className="pl-11 pr-4 flex flex-wrap gap-2 mt-2">
                  {msg.options.map((opt, i) => (
                    <Button 
                      key={i} 
                      variant={opt.includes("Khác") ? "outline" : "default"}
                      className={`rounded-full shadow-sm text-sm ${opt.includes("Khác") ? "border-gray-200 text-gray-600 hover:bg-gray-50" : "bg-pink-50 text-pink-600 hover:bg-pink-100 border-none"}`}
                      onClick={() => handleOptionClick(opt)}
                    >
                      {opt.includes("Khác") ? "Khác" : opt}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex items-end space-x-3 justify-start">
              <Avatar className="w-8 h-8 shrink-0 mb-1 border border-pink-100">
                <AvatarFallback className="bg-pink-50 text-pink-600">
                  <Sparkles className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm flex items-center space-x-2">
                <div className="w-2 h-2 bg-pink-400/60 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-pink-400/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-pink-400/60 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100 min-h-[88px] flex items-center justify-center">
          {isFinished ? (
            <div className="flex flex-col items-center justify-center py-2 animate-in fade-in slide-in-from-bottom-4 w-full">
              <p className="text-gray-500 text-sm mb-3">Quá trình khảo sát y tế đã hoàn tất.</p>
              <Button size="lg" className="w-full sm:w-auto px-8 bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-md shadow-pink-200" onClick={finishScreening}>
                Xem phân tích sức khỏe từ AI
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          ) : showInput ? (
            <div className="relative flex items-center w-full animate-in fade-in slide-in-from-bottom-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute left-1 text-slate-400 hover:text-slate-600"
                onClick={() => setShowInput(false)}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                placeholder="Mô tả chi tiết triệu chứng của bạn..."
                className="pl-10 pr-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus-visible:ring-pink-500 focus-visible:border-pink-500 text-base"
                disabled={isLoading}
                autoFocus
              />
              <Button 
                size="icon" 
                className="absolute right-2 h-10 w-10 rounded-xl bg-pink-600 hover:bg-pink-700 text-white shadow-sm shadow-pink-200"
                onClick={handleSendText}
                disabled={!input.trim() || isLoading}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-sm text-gray-400 italic text-center">
              Hãy chọn một trong các gợi ý phía trên để tiếp tục trò chuyện.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
