import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username, 
          email, 
          phoneNumber, 
          password, 
          roleName: "PATIENT" 
        }),
      });

      if (!response.ok) {
        throw new Error('Đăng ký thất bại. Tên đăng nhập hoặc email có thể đã tồn tại.');
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi đăng ký");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Cột trái: Hình ảnh/Branding */}
      <div className="hidden md:flex flex-col justify-between bg-secondary p-12 text-secondary-foreground relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-10 -right-10 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-pink-500 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <Link to="/" className="flex items-center space-x-2 w-fit">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xl">C</div>
            <span className="font-semibold text-2xl text-primary">CareBridge</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold mb-6 leading-tight text-primary">Bắt đầu hành trình của bạn</h1>
          <p className="text-muted-foreground text-lg mb-8">
            Chỉ với vài thao tác cơ bản, bạn đã có thể tiếp cận giải pháp y tế tối ưu cho mẹ và bé.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              <span className="text-base font-medium">Theo dõi thai kỳ thông minh</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              <span className="text-base font-medium">Hồ sơ bệnh án đồng bộ điện tử</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              <span className="text-base font-medium">Kết nối bác sĩ mọi lúc mọi nơi</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cột phải: Form đăng ký */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="md:hidden flex items-center space-x-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-pink-600 flex items-center justify-center text-white font-bold">C</div>
            <span className="font-semibold text-xl text-primary">CareBridge</span>
          </div>

          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-3xl font-bold tracking-tight">Tạo tài khoản mới</h2>
            <p className="text-muted-foreground">
              Nhập thông tin bên dưới để đăng ký tài khoản
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded text-sm">
                Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...
              </div>
            )}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="username">
                  Tên đăng nhập
                </label>
                <Input 
                  id="username" 
                  placeholder="nhap_ten_dang_nhap" 
                  className="h-11" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="email">
                  Email
                </label>
                <Input 
                  id="email" 
                  placeholder="name@example.com" 
                  type="email" 
                  className="h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="phoneNumber">
                  Số điện thoại
                </label>
                <Input 
                  id="phoneNumber" 
                  placeholder="0912345678" 
                  type="tel" 
                  className="h-11"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="password">
                  Mật khẩu
                </label>
                <Input 
                  id="password" 
                  type="password" 
                  className="h-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button className="w-full h-11 text-base font-semibold" disabled={isLoading || success}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  Đăng ký tài khoản
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            
            <p className="text-xs text-center text-muted-foreground">
              Bằng việc đăng ký, bạn đồng ý với{" "}
              <a href="#" className="underline hover:text-primary">Điều khoản dịch vụ</a> và{" "}
              <a href="#" className="underline hover:text-primary">Chính sách bảo mật</a> của chúng tôi.
            </p>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Đăng ký qua mạng xã hội
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="h-11">
              Google
            </Button>
            <Button variant="outline" className="h-11">
              Facebook
            </Button>
          </div>

          <p className="px-8 text-center text-sm text-muted-foreground mt-8">
            Đã có tài khoản?{" "}
            <Link to="/login" className="underline underline-offset-4 hover:text-primary font-semibold">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
