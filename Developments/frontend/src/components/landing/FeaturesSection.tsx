import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { 
  Calendar, 
  Activity, 
  Users, 
  Stethoscope, 
  Share2, 
  Shield,
  Smartphone,
  BookOpen
} from "lucide-react";

const features = [
  {
    icon: Calendar,
    title: "Quản lý lịch hẹn",
    description: "Đặt lịch khám, nhắc nhở trước ngày hẹn và lưu trữ kết quả thăm khám chi tiết.",
    badge: "Tính năng cốt lõi"
  },
  {
    icon: Activity,
    title: "Theo dõi sức khỏe",
    description: "Ghi chép chỉ số tại nhà (cân nặng, huyết áp) và nhật ký phát triển của bé (Baby Journal).",
    badge: "Tính năng cốt lõi"
  },
  {
    icon: Stethoscope,
    title: "Chỉ định từ bác sĩ",
    description: "Nhận và theo dõi phác đồ điều trị, đơn thuốc và lời khuyên trực tiếp từ phòng khám.",
    badge: "Mới"
  },
  {
    icon: Share2,
    title: "Đồng bộ gia đình (Family Sync)",
    description: "Chia sẻ thông tin chăm sóc thai kỳ và sức khỏe em bé an toàn với người thân.",
    badge: "Nâng cao"
  },
  {
    icon: Users,
    title: "Tương tác trực tuyến",
    description: "Giữ liên lạc với bác sĩ và nhân viên phòng khám để giải đáp thắc mắc sau khi khám.",
    badge: "Nâng cao"
  },
  {
    icon: Shield,
    title: "Bảo mật & An toàn dữ liệu",
    description: "Bảo mật thông tin bệnh án theo tiêu chuẩn cao. Chỉ chia sẻ dữ liệu với sự đồng ý của bệnh nhân.",
    badge: "Hệ thống"
  },
  {
    icon: Smartphone,
    title: "Trải nghiệm Đa nền tảng",
    description: "Truy cập thông tin sức khỏe của bạn mọi lúc, mọi nơi thông qua ứng dụng di động và web.",
    badge: "Cơ bản"
  },
  {
    icon: BookOpen,
    title: "Kiến thức y khoa chuẩn",
    description: "Tiếp cận kho bài viết, hướng dẫn chăm sóc được biên soạn và kiểm duyệt bởi chính phòng khám.",
    badge: "Nâng cao"
  }
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4">
            Đầy đủ tiện ích cho hành trình chăm sóc
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            Từ theo dõi thai kỳ đến những năm tháng đầu đời của trẻ, CareBridge cung cấp 
            mọi công cụ để kết nối gia đình và hệ thống y tế.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <feature.icon className="h-8 w-8 text-primary" />
                  <Badge variant="secondary" className="text-xs">
                    {feature.badge}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
