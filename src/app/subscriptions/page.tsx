"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Check, Zap, Shield, Crown, ArrowRight, Loader2, TrendingDown } from "lucide-react";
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
    actualValue: "1050",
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
    price: "1099",
    originalPrice: "1400",
    actualValue: "1400",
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
  const { user } = useUser();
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
      toast({ variant: "destructive", title: "فشل الاشتراك" });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-12 bg-background space-y-12 max-w-7xl mx-auto text-right" dir="rtl">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black text-primary">عضوية برق الشهرية ⚡</h1>
        <p className="text-xl text-muted-foreground font-bold">عربيتك دايمًا فابريكة - عرض الإطلاق لفترة محدودة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
        {PLANS.map((plan) => (
          <Card key={plan.id} className={`relative flex flex-col border-2 transition-all bg-card/40 backdrop-blur-md ${plan.border} ${plan.popular ? 'ring-2 ring-primary shadow-2xl scale-105 z-10' : ''}`}>
            {plan.launchOffer && <div className="absolute top-0 left-0 bg-red-600 text-white px-6 py-1 text-sm font-black -rotate-45 -translate-x-6 translate-y-2">عرض إطلاق</div>}
            <CardHeader className={`p-8 bg-gradient-to-br ${plan.color}`}>
              <div className="flex justify-between items-start">
                {plan.icon}
                <div className="text-left">
                  <div className="flex flex-col">
                    <span className="text-4xl font-black text-primary">{plan.price}</span>
                    <span className="text-sm text-muted-foreground line-through opacity-50">{plan.originalPrice} ج.م</span>
                  </div>
                </div>
              </div>
              <CardTitle className="text-2xl font-black mt-4">{plan.name}</CardTitle>
              <div className="mt-2 inline-flex items-center gap-1 bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-black">
                <TrendingDown className="w-3 h-3" /> القيمة الفعلية: {plan.actualValue} ج.م
              </div>
            </CardHeader>
            <CardContent className="p-8 flex-1 space-y-4">
              {plan.features.map((f, i) => (
                <div key={i} className="flex items-center gap-3 font-bold text-sm">
                  <Check className="w-5 h-5 text-primary" /> <span>{f}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter className="p-8">
              <Button 
                onClick={() => handleSubscribe(plan.id)}
                disabled={loadingPlan !== null || userData?.subscription?.plan === plan.id}
                className="w-full h-14 text-xl font-black bg-primary gold-shadow"
              >
                {loadingPlan === plan.id ? <Loader2 className="animate-spin" /> : 
                 userData?.subscription?.plan === plan.id ? "خطتك الحالية" : "اشترك بخصم الإطلاق"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <Button variant="ghost" onClick={() => router.push("/")} className="gap-2 font-black">
          <ArrowRight className="w-4 h-4" /> العودة للرئيسية
        </Button>
      </div>
    </div>
  );
}
