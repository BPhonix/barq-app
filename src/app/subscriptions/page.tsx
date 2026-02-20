
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Check, Zap, Shield, Crown, ArrowRight, Loader2, Sparkles, TrendingDown } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

const PLANS = [
  {
    id: "lite",
    name: "برق لايت",
    price: "449",
    originalPrice: "600",
    actualValue: "600",
    description: "مثالية للمحافظة الأسبوعية",
    icon: <Shield className="w-8 h-8 text-orange-400" />,
    features: [
      "4 غسيل خارجي شهرياً",
      "غسيل ماتور مرة واحدة شهرياً",
      "أولوية في الحجز",
      "خصم 10% على الخدمات الإضافية"
    ],
    color: "from-orange-400/20 to-orange-600/20",
    border: "border-orange-500/30",
    launchOffer: true
  },
  {
    id: "plus",
    name: "برق بلس",
    price: "799",
    originalPrice: "1050",
    actualValue: "1,050",
    description: "الباقة الأكثر توازناً وقوة",
    icon: <Zap className="w-8 h-8 text-slate-300" />,
    features: [
      "2 غسيل كامل (داخلي وخارجي)",
      "2 غسيل خارجي سريع",
      "غسيل ماتور مرتين شهرياً",
      "تعقيم داخلي مرة واحدة",
      "خصم 15% على الخدمات الإضافية"
    ],
    color: "from-slate-300/20 to-slate-500/20",
    border: "border-slate-400/30",
    popular: true,
    launchOffer: true
  },
  {
    id: "pro",
    name: "برق برو",
    price: "1,099",
    originalPrice: "1,199",
    actualValue: "1,400+",
    description: "لأصحاب السيارات الفاخرة",
    icon: <Crown className="w-8 h-8 text-primary" />,
    features: [
      "4 غسيل كامل احترافي",
      "غسيل ماتور مرتين",
      "تلميع داخلي في كل مرة",
      "تلميع جنوط احترافي",
      "أولوية قصوى (VIP)",
      "خصم 20% على الخدمات الإضافية"
    ],
    color: "from-primary/20 to-yellow-600/20",
    border: "border-primary/40",
    launchOffer: true
  },
];

export default function SubscriptionsPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const { data: userData } = useDoc(userDocRef);

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      router.push("/register");
      return;
    }

    setLoadingPlan(planId);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 1);

      await updateDoc(doc(db, "users", user.uid), {
        subscription: {
          plan: planId,
          status: "active",
          startDate: serverTimestamp(),
          expiryDate: expiryDate.toISOString(),
        },
        updatedAt: serverTimestamp(),
      });

      toast({
        title: "تم الاشتراك بنجاح!",
        description: `أنت الآن عضو في ${PLANS.find(p => p.id === planId)?.name}`,
      });
      router.push("/profile");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "فشل الاشتراك",
        description: "حدث خطأ أثناء معالجة الطلب.",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  if (isUserLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen p-6 md:p-12 bg-background space-y-12 max-w-7xl mx-auto text-right" dir="rtl">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-black text-primary drop-shadow-[0_0_15px_rgba(255,215,0,0.3)]">عضوية برق الشهرية ⚡</h1>
        <p className="text-2xl md:text-3xl text-foreground font-black italic tracking-wide">عربيتك دايمًا فابريكة</p>
        <div className="flex justify-center gap-2 pt-2">
           <Sparkles className="text-primary w-5 h-5 animate-pulse" />
           <span className="text-muted-foreground font-bold">باقات حصرية تناسب احتياجاتك - عرض الإطلاق لفترة محدودة</span>
           <Sparkles className="text-primary w-5 h-5 animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
        {PLANS.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative flex flex-col overflow-hidden border-2 transition-all duration-300 hover:scale-105 bg-card/40 backdrop-blur-md ${plan.border} ${plan.popular ? 'ring-2 ring-primary shadow-2xl gold-shadow scale-105 z-10' : ''}`}
          >
            {plan.launchOffer && (
              <div className="absolute top-0 left-0 bg-red-600 text-white px-6 py-1 text-sm font-black -rotate-45 -translate-x-6 translate-y-2 shadow-lg">عرض إطلاق</div>
            )}
            {plan.popular && (
              <div className="absolute top-0 right-0 bg-primary text-background px-4 py-1 text-sm font-black rounded-bl-xl">الأكثر طلباً</div>
            )}
            <CardHeader className={`p-8 bg-gradient-to-br ${plan.color}`}>
              <div className="flex justify-between items-start mb-4">
                {plan.icon}
                <div className="text-left">
                  <div className="flex flex-col">
                    <span className="text-4xl font-black text-primary">{plan.price}</span>
                    <span className="text-sm text-muted-foreground line-through opacity-50">{plan.originalPrice} ج.م</span>
                  </div>
                  <span className="text-xs text-muted-foreground mr-1 font-bold">ج.م/شهر</span>
                </div>
              </div>
              <CardTitle className="text-2xl font-black">{plan.name}</CardTitle>
              <div className="mt-2 inline-flex items-center gap-1 bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-black">
                <TrendingDown className="w-3 h-3" />
                القيمة الفعلية: {plan.actualValue} ج.م
              </div>
            </CardHeader>
            <CardContent className="p-8 flex-1 space-y-4">
              {plan.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3 text-foreground/90 font-bold">
                  <span className="shrink-0"><Check className="w-5 h-5 text-primary" /></span>
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter className="p-8 pt-0">
              <Button 
                onClick={() => handleSubscribe(plan.id)}
                disabled={loadingPlan !== null || userData?.subscription?.plan === plan.id}
                className={`w-full h-14 text-xl font-black rounded-xl transition-all ${
                  userData?.subscription?.plan === plan.id 
                    ? 'bg-green-600/20 text-green-500 border border-green-500/30' 
                    : 'bg-primary hover:bg-primary/90 gold-shadow'
                }`}
              >
                {loadingPlan === plan.id ? <Loader2 className="animate-spin" /> : 
                 userData?.subscription?.plan === plan.id ? "خطتك الحالية" : "اشترك بخصم الإطلاق"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="text-center pt-8">
        <Button variant="ghost" onClick={() => router.push("/")} className="gap-2 text-muted-foreground hover:text-primary rounded-full font-black">
          <ArrowRight className="w-4 h-4" /> العودة للرئيسية
        </Button>
      </div>
    </div>
  );
}
