import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Cơ bản",
    price: "Miễn phí",
    description: "Dành cho phòng khám nhỏ và bác sĩ hành nghề độc lập",
    features: [
      "Tối đa 3 nhân sự y tế",
      "Quản lý lịch hẹn bệnh nhân",
      "Hồ sơ bệnh án điện tử (EMR)",
      "Tin nhắn nhắc hẹn tự động",
      "Hỗ trợ qua email"
    ],
    cta: "Bắt đầu ngay",
    popular: false
  },
  {
    name: "Chuyên nghiệp",
    price: "999.000đ",
    description: "Đầy đủ tính năng cho phòng khám và trung tâm sản nhi",
    features: [
      "Không giới hạn nhân sự y tế",
      "Bao gồm tính năng Gói Cơ bản",
      "Ứng dụng Mobile cho bệnh nhân",
      "Đồng bộ gia đình (Family Sync)",
      "Quản lý Gói dịch vụ (Packages)",
      "Hỗ trợ kỹ thuật ưu tiên 24/7",
      "Báo cáo & Phân tích chuyên sâu"
    ],
    cta: "Đăng ký dùng thử",
    popular: true
  },
  {
    name: "Giải pháp Tổng thể",
    price: "Liên hệ",
    description: "Dành cho chuỗi phòng khám có nhu cầu tùy biến cao",
    features: [
      "Không giới hạn quy mô",
      "Tích hợp hệ thống nội bộ (API)",
      "Bảo mật cấp doanh nghiệp",
      "Nhân viên hỗ trợ chuyên trách",
      "Cam kết chất lượng dịch vụ (SLA)",
      "Đào tạo sử dụng tận nơi",
      "Tùy chỉnh giao diện thương hiệu"
    ],
    cta: "Liên hệ tư vấn",
    popular: false
  }
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4">
            Giải pháp phần mềm cho Phòng Khám
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            Lựa chọn gói dịch vụ phù hợp với quy mô phòng khám của bạn. Tối ưu hóa quy trình chăm sóc và kết nối bệnh nhân.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  Được lựa chọn nhiều
                </Badge>
              )}
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
                <div className="mb-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.price !== "Miễn phí" && plan.price !== "Liên hệ" && (
                    <span className="text-muted-foreground">/tháng</span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  variant={plan.popular ? "default" : "outline"}
                >
                  {plan.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
