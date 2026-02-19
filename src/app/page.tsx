
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Car, MapPin, Calendar, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export default function Home() {
  const store = useAppStore();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(store.getUser());
  }, []);

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-car');
  const logoImage = PlaceHolderImages.find(img => img.id === 'logo');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-6 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-50 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20">
            B
          </div>
          <span className="text-2xl font-bold tracking-tight text-primary">BARQ</span>
        </div>
        <div>
          {user ? (
            <Link href="/profile">
              <Button variant="ghost" className="rounded-full text-primary font-bold">
                {user.name}
              </Button>
            </Link>
          ) : (
            <Link href="/register">
              <Button variant="default" className="rounded-full bg-primary hover:bg-primary/90">
                تسجيل
              </Button>
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="relative h-[60vh] flex items-center justify-center text-center p-6">
          <div className="absolute inset-0 z-0">
            <Image 
              src={heroImage?.imageUrl || ""} 
              alt="Hero Car" 
              fill 
              className="object-cover opacity-20"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background"></div>
          </div>
          
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h1 className="text-5xl md:text-7xl font-bold text-primary leading-tight">
              نظافة سيارتك <br /> <span className="text-secondary">في سرعة البرق</span>
            </h1>
            <p className="text-lg text-muted-foreground font-medium">
              أفضل خدمة غسيل سيارات متنقلة تصلك أينما كنت. دقة، سرعة، واحترافية.
            </p>
            <div className="pt-8">
              <Link href={user ? "/booking" : "/register"}>
                <Button size="lg" className="h-16 px-12 text-xl font-bold rounded-full bg-primary hover:bg-primary/90 shadow-xl shadow-primary/30 animate-pulse">
                  احجز الان لغسيل عربيتك
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="p-12 bg-white/40">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<MapPin className="w-8 h-8 text-secondary" />}
              title="نصل إليك"
              description="أينما كان موقعك، فريقنا مجهز بالكامل للوصول إليك وتقديم الخدمة."
            />
            <FeatureCard 
              icon={<Calendar className="w-8 h-8 text-secondary" />}
              title="مواعيد مرنة"
              description="نعمل من الساعة 3 عصراً وحتى 2 بعد منتصف الليل لراحتك."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-8 h-8 text-secondary" />}
              title="جودة مضمونة"
              description="نستخدم أفضل المواد والتقنيات لضمان لمعان وحماية سيارتك."
            />
          </div>
        </section>
      </main>

      <footer className="p-12 bg-primary text-white text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
             <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-primary font-bold">B</div>
             <span className="text-xl font-bold tracking-tight">BARQ CarWash</span>
          </div>
          <p className="opacity-80">© {new Date().getFullYear()} جميع الحقوق محفوظة لبرق لغسيل السيارات</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-none bg-transparent hover:translate-y-[-5px] transition-transform">
      <CardContent className="flex flex-col items-center p-6 text-center space-y-4">
        <div className="p-4 bg-secondary/10 rounded-2xl">
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-primary">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
