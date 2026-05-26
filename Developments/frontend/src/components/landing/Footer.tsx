import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-pink-600 flex items-center justify-center text-white font-bold">C</div>
              <span className="font-semibold text-xl">CareBridge</span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-md">
              Nền tảng công nghệ y tế kết nối sự chăm sóc giữa phòng khám và gia đình. Giải pháp chuyển đổi số cho y tế sản nhi.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input 
                placeholder="Nhập email của bạn" 
                className="max-w-xs"
              />
              <Button>Đăng ký tư vấn</Button>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-4">Giải pháp</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Dành cho Phòng khám</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Dành cho Bệnh nhân</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Tính năng nổi bật</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Bảng giá dịch vụ</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-4">Tài nguyên</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Cẩm nang mẹ bầu</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Sổ tay chăm sóc bé</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Kiến thức y khoa</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-4">Công ty</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Về chúng tôi</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Tuyển dụng</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Liên hệ</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Hỗ trợ khách hàng</a></li>
            </ul>
          </div>
        </div>
        
        <Separator className="my-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground mb-4 md:mb-0">
            © 2026 CareBridge. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Chính sách bảo mật</a>
            <a href="#" className="hover:text-foreground transition-colors">Điều khoản sử dụng</a>
            <a href="#" className="hover:text-foreground transition-colors">Tuyên bố miễn trừ y tế</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
