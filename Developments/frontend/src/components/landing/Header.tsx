import { Button } from "../ui/button";
import { Menu } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function Header() {
  const { isAuthenticated, username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-pink-600 flex items-center justify-center text-white font-bold">C</div>
            <span className="font-semibold text-xl">CareBridge</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Tính năng
            </a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Bảng giá
            </a>
            <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">
              Đánh giá
            </a>
            <a href="#docs" className="text-muted-foreground hover:text-foreground transition-colors">
              Tài liệu
            </a>
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <span className="hidden md:inline-flex text-sm font-medium text-foreground/80">
                Xin chào, {username || 'Người dùng'}
              </span>
              {!(username && username.toLowerCase().includes('doctor')) && (
                <Button variant="outline" className="text-pink-600 border-pink-200 bg-pink-50 hover:bg-pink-100 hover:text-pink-700" asChild>
                  <Link to="/dashboard">Cổng Mẹ bầu</Link>
                </Button>
              )}
              <Button variant="ghost" onClick={handleLogout}>
                Đăng xuất
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" className="hidden md:inline-flex" asChild>
                <Link to="/login">Đăng nhập</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Đăng ký</Link>
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
