
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, CheckCircle2, Star } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser } from "@/firebase";

export default function Home() {
  const { user, isUserLoading } = useUser();

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-car');
  const logoImage = PlaceHolderImages.find(img => img.id === 'logo');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 md:p-6 flex justify-between items-center bg-white/70 backdrop-blur-md sticky top-0 z-50 border-b border-primary/10">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 overflow-hidden rounded-xl shadow-md border border-primary/10">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="برق لوجو" 
              fill
              className="object-cover"
              data-ai-hint="car wash logo"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tighter text-primary leading-none">برق</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">CAR WASH</span>
          </div>
        </div>
        <div>
          {!isUserLoading && (
            user ? (
              <Link href="/profile">
                <Button variant="ghost" className="rounded-full text-primary font-bold hover:bg-primary/5">
                   حسابي
                </Button>
              </Link>
            ) : (
              <Link href="/register">
                <Button variant="default" className="rounded-full bg-primary hover:bg-primary/90 px-6 font-bold shadow-lg shadow-primary/20">
                  تسجيل جديد
                </Button>
              </Link>
            )
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="relative h-[70vh] flex items-center justify-center text-center p-6 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image 
              src={heroImage?.imageUrl || ""} 
              alt="Hero Car" 
              fill 
              className="object-cover opacity-30 scale-110"
              priority
              data-ai-hint="clean car"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background"></div>
          </div>
          
          <div className="relative z-10 max-w-3xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 bg-secondary/20 text-secondary-foreground px-4 py-2 rounded-full text-sm font-bold animate-bounce">
              <Star className="w-4 h-4 fill-secondary" />
              <span>أفضل خدمة متنقلة في المملكة</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black text-primary leading-tight tracking-tighter">
              نظافة سيارتك <br /> <span className="text-secondary drop-shadow-sm">في سرعة البرق</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-xl mx-auto">
              نحن لا نغسل السيارات فقط، نحن نعيد لها بريق الوكالة عند باب بيتك.
            </p>
            <div className="pt-4">
              <Link href={user ? "/booking" : "/register"}>
                <Button size="lg" className="h-16 px-12 text-2xl font-black rounded-full bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/30 transition-all hover:scale-105 active:scale-95">
                  احجز غسلتك الآن
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="p-12 md:p-24 bg-white/40">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<MapPin className="w-10 h-10 text-primary" />}
              title="نصل لعنوانك"
              description="لا داعي للانتظار في المغاسل، فريق برق يصلك أينما كنت في منزلك أو عملك."
            />
            <FeatureCard 
              icon={<Calendar className="w-10 h-10 text-primary" />}
              title="جدولة مرنة"
              description="نعمل من 3 عصراً حتى 2 صباحاً. اختر الموعد الذي يناسب جدولك المزدحم."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-10 h-10 text-primary" />}
              title="اتقان واحترافية"
              description="مواد أصلية، أدوات حديثة، وفريق مدرب لضمان أعلى مستويات النظافة."
            />
          </div>
        </section>
      </main>

      <footer className="p-12 bg-primary text-white text-center border-t border-white/10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-col items-center gap-4">
             <div className="relative w-20 h-20 bg-white rounded-3xl p-2 shadow-2xl rotate-3 transition-transform hover:rotate-0">
                <Image 
                  src={logoImage?.imageUrl || ""} 
                  alt="برق لوجو" 
                  fill
                  className="object-cover p-1 rounded-2xl"
                  data-ai-hint="car wash logo"
                />
             </div>
             <div className="text-center">
                <span className="text-3xl font-black tracking-tighter">برق</span>
                <p className="text-sm opacity-60 font-bold tracking-[0.2em] mt-1">CAR WASH SERVICE</p>
             </div>
          </div>
          <div className="flex justify-center gap-8 text-sm font-medium opacity-80">
            <Link href="#" className="hover:underline">من نحن</Link>
            <Link href="#" className="hover:underline">الخدمات</Link>
            <Link href="#" className="hover:underline">اتصل بنا</Link>
          </div>
          <div className="pt-8 border-t border-white/10 opacity-60 text-xs">
            <p>© {new Date().getFullYear()} جميع الحقوق محفوظة لشركة برق لغسيل السيارات المتنقلة</p>
            <p className="mt-2">معاك وقت ما تحب</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-none bg-transparent group cursor-default">
      <CardContent className="flex flex-col items-center p-6 text-center space-y-6">
        <div className="p-6 bg-primary/5 rounded-[2.5rem] transition-all group-hover:bg-primary/10 group-hover:scale-110 duration-300">
          {icon}
        </div>
        <div className="space-y-2">
          <h3 className="text-3xl font-black text-primary">{title}</h3>
          <p className="text-muted-foreground leading-relaxed font-medium">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
