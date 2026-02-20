"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, CheckCircle2, Zap } from "lucide-react";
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
      <header className="p-4 md:px-8 flex justify-between items-center bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 overflow-hidden rounded-lg bg-primary/10 flex items-center justify-center">
            {logoImage?.imageUrl ? (
              <Image 
                src={logoImage.imageUrl} 
                alt="BARQ Logo" 
                fill
                className="object-cover"
                data-ai-hint="car logo"
              />
            ) : (
              <Zap className="text-primary w-6 h-6" />
            )}
          </div>
          <span className="text-2xl font-black text-primary tracking-tighter">BARQ</span>
        </div>
        <nav className="flex items-center gap-4">
          {!isUserLoading && (
            user ? (
              <Link href="/profile">
                <Button variant="outline" className="rounded-full">حسابي</Button>
              </Link>
            ) : (
              <Link href="/register">
                <Button className="rounded-full px-6">ابدأ الآن</Button>
              </Link>
            )
          )}
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative py-20 md:py-32 flex items-center justify-center text-center px-6 overflow-hidden">
          <div className="absolute inset-0 z-0">
            {heroImage?.imageUrl && (
              <Image 
                src={heroImage.imageUrl} 
                alt="Hero Car" 
                fill 
                className="object-cover opacity-10"
                priority
                data-ai-hint="luxury car"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-background"></div>
          </div>
          
          <div className="relative z-10 max-w-4xl mx-auto space-y-6">
            <h1 className="text-4xl md:text-6xl font-extrabold text-primary leading-tight">
              نظافة واحترافية <br /> <span className="text-foreground">تصلك لباب بيتك مع BARQ</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              خدمة غسيل السيارات المتنقلة الرائدة، نهتم بأدق التفاصيل لنعيد لسيارتك بريقها المفقود.
            </p>
            <div className="pt-6">
              <Link href={user ? "/booking" : "/register"}>
                <Button size="lg" className="h-14 px-10 text-xl font-bold rounded-full shadow-lg transition-transform hover:scale-105">
                  احجز موعدك الآن
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<MapPin className="w-8 h-8 text-primary" />}
              title="خدمة متنقلة"
              description="نصل إليك في أي مكان، سواء في المنزل أو العمل، لتوفير وقتك وجهدك."
            />
            <FeatureCard 
              icon={<Calendar className="w-8 h-8 text-primary" />}
              title="مواعيد مرنة"
              description="نعمل على مدار الساعة تقريباً لنناسب جدولك، من 3 عصراً وحتى 2 صباحاً."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-8 h-8 text-primary" />}
              title="جودة مضمونة"
              description="نستخدم أفضل مواد التنظيف وأدوات احترافية لضمان حماية طلاء سيارتك."
            />
          </div>
        </section>
      </main>

      <footer className="py-12 bg-white border-t">
        <div className="max-w-6xl mx-auto px-6 flex flex-col items-center space-y-6">
          <div className="flex items-center gap-3">
             <div className="relative w-12 h-12 overflow-hidden rounded-xl border bg-primary/5 flex items-center justify-center">
                {logoImage?.imageUrl ? (
                  <Image 
                    src={logoImage.imageUrl} 
                    alt="BARQ Logo" 
                    fill
                    className="object-cover"
                    data-ai-hint="car logo"
                  />
                ) : (
                  <Zap className="text-primary w-8 h-8" />
                )}
             </div>
             <span className="text-3xl font-black text-primary tracking-tighter">BARQ</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#" className="hover:text-primary">عن الشركة</Link>
            <Link href="#" className="hover:text-primary">الخدمات</Link>
            <Link href="#" className="hover:text-primary">الشروط والأحكام</Link>
          </div>
          <p className="text-xs text-muted-foreground text-center">© {new Date().getFullYear()} جميع الحقوق محفوظة لشركة BARQ لغسيل السيارات المتنقلة</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-sm bg-white hover:shadow-md transition-shadow">
      <CardContent className="flex flex-col items-center p-8 text-center space-y-4">
        <div className="p-4 bg-primary/10 rounded-2xl">
          {icon}
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
