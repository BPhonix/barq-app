
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User, Car, Calendar, MapPin, LogOut, Loader2, Clock, CheckCircle2, AlertCircle, ArrowRight, Phone, Crown, Sparkles, ShieldCheck } from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useAuth } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "users", user.uid, "appointments"),
      orderBy("createdAt", "desc")
    );
  }, [db, user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);
  const { data: appointments, isLoading: isAppsLoading } = useCollection(appointmentsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/register");
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "تم تسجيل الخروج", description: "نتمنى رؤيتك قريباً!" });
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  };

  const getPlanDetails = (plan: string) => {
    switch(plan) {
      case 'lite': return { name: 'برق لايت', color: 'text-orange-400', bg: 'bg-orange-400/10' };
      case 'plus': return { name: 'برق بلس', color: 'text-slate-300', bg: 'bg-slate-300/10' };
      case 'pro': return { name: 'برق برو', color: 'text-primary', bg: 'bg-primary/10' };
      default: return { name: 'بدون اشتراك', color: 'text-muted-foreground', bg: 'bg-muted/10' };
    }
  };

  if (isUserLoading || isUserDataLoading || isAppsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const planInfo = getPlanDetails(userData?.subscription?.plan || 'none');

  return (
    <div className="min-h-screen p-6 md:p-12 bg-background max-w-6xl mx-auto space-y-8 text-right" dir="rtl">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8">
        <Link href="/">
           <Button variant="ghost" className="rounded-full gap-2 text-muted-foreground hover:text-primary font-bold">
              <ArrowRight className="w-4 h-4" /> الرئيسية
           </Button>
        </Link>
        <Button variant="destructive" onClick={handleLogout} className="rounded-full gap-2 bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive hover:text-white transition-all font-bold">
           <LogOut className="w-4 h-4" /> تسجيل الخروج
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* User Sidebar Dashboard */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-2xl round-aesthetic overflow-hidden bg-primary text-background gold-shadow">
            <CardContent className="p-8 text-center space-y-4">
              <div className="w-24 h-24 bg-background/20 rounded-full flex items-center justify-center mx-auto border-2 border-background/20 backdrop-blur-sm">
                 <User className="w-12 h-12" />
              </div>
              <div className="space-y-1">
                <h2 className="text-3xl font-black tracking-tight">{userData?.fullName}</h2>
                <div className="flex items-center justify-center gap-2 opacity-90 font-bold text-sm">
                   <ShieldCheck className="w-4 h-4" />
                   <span>عضو موثق في BARQ</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact & Car Info */}
          <Card className="border-white/5 shadow-xl round-aesthetic bg-card/60 backdrop-blur-md border">
            <CardContent className="p-8 space-y-6">
               <div className="flex items-center justify-between text-foreground p-3 rounded-2xl bg-white/5">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Car className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-bold mb-1">موديل السيارة</p>
                    <span className="text-lg font-black">{userData?.carModel}</span>
                  </div>
               </div>
               <div className="flex items-center justify-between text-foreground p-3 rounded-2xl bg-white/5">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-bold mb-1">رقم التواصل</p>
                    <span className="text-lg font-black">{userData?.phoneNumber}</span>
                  </div>
               </div>
            </CardContent>
          </Card>

          {/* Subscription Status Card */}
          <Card className={`border-none shadow-xl round-aesthetic overflow-hidden transition-all border ${userData?.subscription?.status === 'active' ? 'bg-primary/5 border-primary/30' : 'bg-card'}`}>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3 justify-end">
                 <h3 className="text-xl font-black">حالة العضوية</h3>
                 <Crown className={`w-8 h-8 ${userData?.subscription?.status === 'active' ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
              </div>
              
              <div className="space-y-3">
                <div className={`flex justify-between items-center p-4 rounded-2xl border ${planInfo.bg} border-white/5`}>
                   <span className="text-muted-foreground font-bold">الباقة:</span>
                   <span className={`font-black text-lg ${planInfo.color}`}>{planInfo.name}</span>
                </div>
                {userData?.subscription?.expiryDate && (
                  <div className="flex justify-between items-center p-4 bg-background/50 rounded-2xl border border-white/5">
                    <span className="text-muted-foreground font-bold">تاريخ التجديد:</span>
                    <span className="font-black">{new Date(userData.subscription.expiryDate).toLocaleDateString('ar-EG')}</span>
                  </div>
                )}
              </div>

              <Link href="/subscriptions" className="block w-full">
                <Button className="w-full h-14 rounded-xl font-black bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-background transition-all">
                   {userData?.subscription?.status === 'active' ? 'إدارة الاشتراك' : 'اشترك الآن ⚡'}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Appointments Dashboard Section */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center bg-card/40 p-6 rounded-3xl border border-white/5 backdrop-blur-sm">
             <div className="text-right">
                <h1 className="text-4xl font-black text-primary">سجل الحجوزات</h1>
                <p className="text-muted-foreground font-medium italic">تابع مواعيد لمعان سيارتك</p>
             </div>
             <Link href="/booking">
                <Button className="rounded-2xl px-10 h-14 font-black gold-shadow text-background bg-primary hover:scale-105 transition-transform">
                   <Sparkles className="w-5 h-5 ml-2" /> حجز موعد جديد
                </Button>
             </Link>
          </div>

          {!appointments || appointments.length === 0 ? (
            <Card className="border-dashed border-2 border-primary/20 bg-primary/5 round-aesthetic py-24">
              <CardContent className="flex flex-col items-center justify-center text-center space-y-6">
                 <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border border-primary/10">
                    <Calendar className="w-12 h-12 text-primary opacity-30" />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black text-primary">لا توجد حجوزات نشطة</h3>
                    <p className="text-muted-foreground font-bold max-w-xs mx-auto">سيارتك تنتظر العناية! احجز موعدك الأول واستمتع ببريق الـ BARQ.</p>
                 </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {appointments.map((app) => (
                <Card key={app.id} className="border-white/5 shadow-lg round-aesthetic hover:border-primary/30 transition-all bg-card/60 backdrop-blur-sm overflow-hidden group border">
                   <div className="flex items-stretch">
                      <div className={`w-3 transition-all ${app.status === 'completed' ? 'bg-green-500' : 'bg-primary group-hover:w-5'}`}></div>
                      <CardContent className="p-8 flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                         {/* Info Column */}
                         <div className="flex flex-col justify-center space-y-4 text-right md:order-last">
                            <div className="space-y-1">
                               <p className="text-xs text-primary font-black uppercase tracking-widest">توقيت الموعد</p>
                               <div className="flex items-center justify-end gap-3 text-foreground font-black text-2xl">
                                  <span>{new Date(app.appointmentDateTime).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                                  <Calendar className="w-6 h-6 text-primary" />
                               </div>
                            </div>
                            <div className="flex items-center justify-end gap-3 text-lg font-bold text-muted-foreground">
                               <span>{app.timeSlot}</span>
                               <Clock className="w-5 h-5" />
                            </div>
                            <div className="flex items-center justify-end gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                               <span className="text-sm font-medium">{app.addressText}</span>
                               <MapPin className="w-5 h-5 text-primary shrink-0" />
                            </div>
                         </div>

                         {/* Status Column */}
                         <div className="flex flex-col justify-center items-start gap-6 border-r border-white/5 pr-0 md:pr-8">
                            <div className={`px-8 py-3 rounded-2xl text-sm font-black flex items-center gap-3 shadow-lg ${
                               app.status === 'pending' 
                               ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                               : 'bg-green-500/10 text-green-500 border border-green-500/20'
                            }`}>
                               {app.status === 'pending' ? 'بانتظار التأكيد' : 'تم التأكيد'}
                               {app.status === 'pending' ? <Clock className="w-5 h-5 animate-spin-slow" /> : <CheckCircle2 className="w-5 h-5" />}
                            </div>
                            
                            <div className="space-y-2">
                               <p className="text-xs text-muted-foreground font-bold">رقم المرجع (Booking ID)</p>
                               <div className="text-lg font-mono font-black text-primary bg-primary/10 px-6 py-2 rounded-xl border border-primary/20 tracking-widest">
                                  #{app.id.substring(0, 8).toUpperCase()}
                                </div>
                            </div>
                         </div>
                      </CardContent>
                   </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
