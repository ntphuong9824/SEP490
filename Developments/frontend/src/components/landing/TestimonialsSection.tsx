import { Card, CardContent } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const testimonials = [
  {
    content: "Từ ngày dùng CareBridge, mình không còn lo quên lịch khám thai hay phải mang theo sổ khám bệnh giấy nữa. Mọi chỉ định của bác sĩ đều có sẵn trên điện thoại.",
    author: "Nguyễn Hương Giang",
    role: "Mẹ bầu thai kỳ tuần 28",
    company: "Hà Nội",
    avatar: "HG"
  },
  {
    content: "Nền tảng giúp phòng khám chúng tôi giữ kết nối liên tục với bệnh nhân. Việc theo dõi chỉ số tại nhà của các thai phụ giúp ích rất nhiều cho quá trình chẩn đoán.",
    author: "BS. Trần Thanh Bình",
    role: "Giám đốc chuyên môn",
    company: "Phòng khám Sản nhi CarePlus",
    avatar: "TB"
  },
  {
    content: "Tôi có thể dễ dàng chia sẻ lịch khám và tình trạng sức khỏe của con với chồng qua tính năng Family Sync. Rất tiện lợi và an tâm.",
    author: "Lê Minh Tâm",
    role: "Mẹ bỉm sữa",
    company: "Hồ Chí Minh",
    avatar: "MT"
  }
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4">
            Được tin tưởng bởi bệnh nhân và bác sĩ
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            Lắng nghe những trải nghiệm thực tế từ các gia đình và chuyên gia y tế đã đồng hành cùng CareBridge.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="h-full">
              <CardContent className="p-6">
                <blockquote className="text-sm mb-4">
                  "{testimonial.content}"
                </blockquote>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src="" />
                    <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-sm">{testimonial.author}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
