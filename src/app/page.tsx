
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, CheckCircle2, Zap, Crown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser } from "@/firebase";

export default function Home() {
  const { user, isUserLoading } = useUser();

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-car');
  const logoImage = PlaceHolderImages.find(img => img.id === 'logo');

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="p-4 md:px-8 flex justify-between items-center bg-background/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 overflow-hidden rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
            {logoImage?.imageUrl ? (
              <Image 
                src={logoImage.imageUrl} 
                alt="BARQ Logo" 
                fill
                className="object-cover"
              />
            ) : (
              <Zap className="text-primary w-6 h-6" />
            )}
          </div>
          <span className="text-2xl font-black text-primary tracking-tighter">BARQ</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/subscriptions" className="hidden md:block">
            <Button variant="ghost" className="text-primary font-bold gap-2">
              <Crown className="w-4 h-4" /> باقات الاشتراك
            </Button>
          </Link>
          {!isUserLoading && (
            user ? (
              <Link href="/profile">
                <Button variant="outline" className="rounded-full border-primary/50 hover:bg-primary/10 text-primary">حسابي</Button>
              </Link>
            ) : (
              <Link href="/register">
                <Button className="rounded-full px-6 font-bold">ابدأ الآن</Button>
              </Link>
            )
          )}
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative py-24 md:py-40 flex items-center justify-center text-center px-6 overflow-hidden">
          <div className="absolute inset-0 z-0">
            {heroImage?.imageUrl && (
              <Image 
                src={heroImage.imageUrl} 
                alt="Hero Car" 
                fill 
                className="object-cover opacity-20"
                priority
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background"></div>
          </div>
          
          <div className="relative z-10 max-w-4xl mx-auto space-y-8">
            <h1 className="text-5xl md:text-7xl font-black leading-tight">
              نظافة واحترافية <br /> 
              <span className="text-primary drop-shadow-[0_0_15px_rgba(255,215,0,0.3)]">تصلك لباب بيتك مع BARQ</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium">
              خدمة غسيل السيارات المتنقلة الرائدة، نهتم بأدق التفاصيل لنعيد لسيارتك بريقها الذهبي.
            </p>
            <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={user ? "/booking" : "/register"}>
                <Button size="lg" className="h-16 px-12 text-xl font-black rounded-full shadow-2xl gold-shadow transition-transform hover:scale-105 active:scale-95">
                  احجز موعدك الآن
                </Button>
              </Link>
              <Link href="/subscriptions">
                <Button size="lg" variant="outline" className="h-16 px-12 text-xl font-black rounded-full border-primary/40 text-primary hover:bg-primary/10">
                  عرض الباقات الشهرية
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-24 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<MapPin className="w-10 h-10 text-primary" />}
              title="خدمة متنقلة"
              description="نصل إليك في أي مكان، سواء في المنزل أو العمل، لتوفير وقتك وجهدك."
            />
            <FeatureCard 
              icon={<Zap className="w-10 h-10 text-primary" />}
              title="باقات توفير"
              description="وفر حتى 30% مع اشتراكاتنا الشهرية المتنوعة التي تناسب احتياجاتك."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-10 h-10 text-primary" />}
              title="جودة مضمونة"
              description="نستخدم أفضل مواد التنظيف وأدوات احترافية لضمان حماية طلاء سيارتك."
            />
          </div>
        </section>
      </main>

      <footer className="py-16 bg-card border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 flex flex-col items-center space-y-8">
          <div className="flex items-center gap-3">
             <div className="relative w-12 h-12 overflow-hidden rounded-xl border border-primary/20 bg-primary/5 flex items-center justify-center">
                {logoImage?.imageUrl ? (
                  <Image 
                    src={logoImage.imageUrl} 
                    alt="BARQ Logo" 
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Zap className="text-primary w-8 h-8" />
                )}
             </div>
             <span className="text-4xl font-black text-primary tracking-tighter">BARQ</span>
          </div>
          <div className="flex gap-10 text-base font-bold text-muted-foreground">
            <Link href="/subscriptions" className="hover:text-primary transition-colors">باقات الاشتراك</Link>
            <Link href="#" className="hover:text-primary transition-colors">الخدمات</Link>
            <Link href="#" className="hover:text-primary transition-colors">الشروط والأحكام</Link>
          </div>
          <p className="text-sm text-muted-foreground text-center opacity-60">© {new Date().getFullYear()} جميع الحقوق محفوظة لشركة BARQ لغسيل السيارات المتنقلة</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border border-white/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group">
      <CardContent className="flex flex-col items-center p-10 text-center space-y-6">
        <div className="p-5 bg-primary/5 rounded-2xl group-hover:bg-primary/10 transition-colors border border-primary/10">
          {icon}
        </div>
        <div className="space-y-3">
          <h3 className="text-2xl font-black text-foreground">{title}</h3>
          <p className="text-muted-foreground leading-relaxed text-lg">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
