
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, CheckCircle2, Zap, Crown, ArrowLeft } from "lucide-react";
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
      {/* Navigation */}
      <header className="p-4 md:px-8 flex justify-between items-center bg-background/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 overflow-hidden rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
             <Zap className="text-primary w-6 h-6 animate-pulse" />
          </div>
          <span className="text-2xl font-black text-primary tracking-tighter">BARQ</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/subscriptions" className="hidden md:block">
            <Button variant="ghost" className="text-primary font-bold gap-2 hover:bg-primary/10">
              <Crown className="w-4 h-4" /> عضوية برق
            </Button>
          </Link>
          {!isUserLoading && (
            user ? (
              <Link href="/profile">
                <Button variant="outline" className="rounded-full border-primary/50 hover:bg-primary/10 text-primary font-black">حسابي</Button>
              </Link>
            ) : (
              <Link href="/register">
                <Button className="rounded-full px-8 font-black bg-primary text-background hover:scale-105 transition-transform shadow-lg gold-shadow">ابدأ الآن</Button>
              </Link>
            )
          )}
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section with Car Background */}
        <section className="relative min-h-[90vh] flex items-center justify-center text-center px-6 overflow-hidden">
          <div className="absolute inset-0 z-0">
            {heroImage?.imageUrl && (
              <Image 
                src={heroImage.imageUrl} 
                alt="Luxury Car Background" 
                fill 
                className="object-cover object-center opacity-40 scale-105"
                priority
              />
            )}
            {/* Cinematic Gradients */}
            <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/80 to-background"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background"></div>
          </div>
          
          <div className="relative z-10 max-w-5xl mx-auto space-y-10 py-20">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 px-6 py-2 rounded-full text-primary font-black text-sm tracking-widest animate-bounce">
               <Zap className="w-4 h-4" /> العناية التي تستحقها سيارتك
            </div>
            <h1 className="text-6xl md:text-8xl font-black leading-tight tracking-tighter">
              نظافة واحترافية <br /> 
              <span className="text-primary drop-shadow-[0_0_30px_rgba(255,215,0,0.5)]">تصلك لباب بيتك</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-bold leading-relaxed">
              خدمة غسيل السيارات المتنقلة الرائدة، نهتم بأدق التفاصيل لنعيد لسيارتك بريقها الفابريكة.
            </p>
            <div className="pt-8 flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link href={user ? "/booking" : "/register"}>
                <Button size="lg" className="h-20 px-16 text-2xl font-black rounded-2xl shadow-2xl gold-shadow transition-all hover:scale-105 active:scale-95 bg-primary text-background">
                  احجز موعدك الآن
                </Button>
              </Link>
              <Link href="/subscriptions">
                <Button size="lg" variant="outline" className="h-20 px-12 text-xl font-black rounded-2xl border-primary/40 text-primary hover:bg-primary/10 backdrop-blur-md">
                  عضوية برق الشهرية ⚡
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-32 relative bg-background">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
            <FeatureCard 
              icon={<MapPin className="w-10 h-10 text-primary" />}
              title="خدمة متنقلة"
              description="نصل إليك في أي مكان، سواء في المنزل أو العمل، لتوفير وقتك وجهدك بأقصى سرعة."
            />
            <FeatureCard 
              icon={<Zap className="w-10 h-10 text-primary" />}
              title="باقات توفير"
              description="وفر حتى 30% مع اشتراكاتنا الشهرية المتنوعة التي تضمن لك نظافة دائمة لسيارتك."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-10 h-10 text-primary" />}
              title="جودة مضمونة"
              description="نستخدم أفضل مواد التنظيف الألمانية لضمان حماية طلاء سيارتك وإعطائها لمعة مبهرة."
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-20 bg-card border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
           {heroImage?.imageUrl && <Image src={heroImage.imageUrl} alt="Watermark" fill className="object-cover grayscale" />}
        </div>
        <div className="max-w-6xl mx-auto px-6 flex flex-col items-center space-y-10 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-xl border border-primary/20 bg-primary/5 flex items-center justify-center">
                <Zap className="text-primary w-8 h-8" />
             </div>
             <span className="text-4xl font-black text-primary tracking-tighter">BARQ</span>
          </div>
          <div className="flex flex-wrap justify-center gap-10 text-lg font-black text-muted-foreground">
            <Link href="/subscriptions" className="hover:text-primary transition-colors">باقات الاشتراك</Link>
            <Link href="/booking" className="hover:text-primary transition-colors">احجز الآن</Link>
            <Link href="#" className="hover:text-primary transition-colors">الخدمات</Link>
            <Link href="#" className="hover:text-primary transition-colors">اتصل بنا</Link>
          </div>
          <p className="text-sm text-muted-foreground text-center opacity-60 font-bold">© {new Date().getFullYear()} جميع الحقوق محفوظة لشركة BARQ لخدمات العناية بالسيارات</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border border-white/5 bg-card/30 backdrop-blur-sm hover:border-primary/40 transition-all duration-500 group round-aesthetic overflow-hidden">
      <CardContent className="flex flex-col items-center p-12 text-center space-y-8">
        <div className="p-6 bg-primary/5 rounded-3xl group-hover:bg-primary/20 transition-all duration-500 border border-primary/10 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </div>
        <div className="space-y-4">
          <h3 className="text-3xl font-black text-foreground group-hover:text-primary transition-colors">{title}</h3>
          <p className="text-muted-foreground leading-relaxed text-xl font-medium">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
