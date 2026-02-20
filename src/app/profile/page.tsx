
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User, Car, Calendar, MapPin, LogOut, Loader2, Clock, CheckCircle2, AlertCircle, ArrowRight, Phone, Crown, Sparkles } from "lucide-react";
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

  const getPlanName = (plan: string) => {
    switch(plan) {
      case 'bronze': return 'الباقة البرونزية';
      case 'silver': return 'الباقة الفضية';
      case 'gold': return 'الباقة الذهبية';
      default: return 'بدون اشتراك';
    }
  };

  if (isUserLoading || isUserDataLoading || isAppsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 bg-background max-w-6xl mx-auto space-y-8 text-right" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <Link href="/">
           <Button variant="ghost" className="rounded-full gap-2 text-muted-foreground hover:text-primary">
              <ArrowRight className="w-4 h-4" /> العودة للرئيسية
           </Button>
        </Link>
        <Button variant="destructive" onClick={handleLogout} className="rounded-full gap-2 bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white transition-all">
           <LogOut className="w-4 h-4" /> تسجيل الخروج
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* User Sidebar Info */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-2xl round-aesthetic overflow-hidden bg-primary text-background gold-shadow">
            <CardContent className="p-8 text-center space-y-4">
              <div className="w-24 h-24 bg-background/20 rounded-full flex items-center justify-center mx-auto border-2 border-background/10">
                 <User className="w-12 h-12" />
              </div>
              <div className="space-y-1">
                <h2 className="text-3xl font-black">{userData?.fullName}</h2>
                <p className="opacity-80 font-bold">{userData?.email}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/5 shadow-xl round-aesthetic bg-card/60 backdrop-blur-md">
            <CardContent className="p-8 space-y-6">
               <div className="flex items-center justify-between text-foreground">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Car className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-lg font-black">{userData?.carModel}</span>
               </div>
               <div className="flex items-center justify-between text-foreground">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-lg font-black">{userData?.phoneNumber}</span>
               </div>
               {userData?.addressText && (
                  <div className="flex items-center justify-between text-foreground">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-sm font-bold truncate max-w-[150px]">{userData.addressText}</span>
                  </div>
               )}
            </CardContent>
          </Card>

          {/* Subscription Status */}
          <Card className={`border-none shadow-xl round-aesthetic overflow-hidden transition-all ${userData?.subscription?.status === 'active' ? 'bg-primary/10 border border-primary/30' : 'bg-card'}`}>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                 <Crown className={`w-8 h-8 ${userData?.subscription?.status === 'active' ? 'text-primary' : 'text-muted-foreground'}`} />
                 <h3 className="text-xl font-black">حالة الاشتراك</h3>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center p-4 bg-background/50 rounded-2xl border border-white/5">
                   <span className="text-muted-foreground font-bold">الباقة الحالية:</span>
                   <span className="text-primary font-black text-lg">{getPlanName(userData?.subscription?.plan)}</span>
                </div>
                {userData?.subscription?.expiryDate && (
                  <div className="flex justify-between items-center p-4 bg-background/50 rounded-2xl border border-white/5">
                    <span className="text-muted-foreground font-bold">ينتهي في:</span>
                    <span className="font-black">{new Date(userData.subscription.expiryDate).toLocaleDateString('ar-EG')}</span>
                  </div>
                )}
              </div>

              <Link href="/subscriptions" className="block w-full">
                <Button className="w-full h-12 rounded-xl font-black bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-background transition-all">
                   {userData?.subscription?.status === 'active' ? 'تغيير الباقة' : 'اشترك الآن'}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Appointments List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-end">
             <div className="text-right">
                <h1 className="text-4xl font-black text-primary">حجوزاتي</h1>
                <p className="text-muted-foreground italic font-medium">تاريخ مواعيدك مع BARQ</p>
             </div>
             <Link href="/booking">
                <Button className="rounded-full px-8 h-12 font-black gold-shadow">حجز جديد</Button>
             </Link>
          </div>

          {!appointments || appointments.length === 0 ? (
            <Card className="border-dashed border-2 border-primary/20 bg-primary/5 round-aesthetic py-20">
              <CardContent className="flex flex-col items-center justify-center text-center space-y-6">
                 <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border border-primary/10">
                    <Sparkles className="w-10 h-10 text-primary opacity-40" />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black text-primary">لا توجد حجوزات حتى الآن</h3>
                    <p className="text-muted-foreground font-medium">سيارتك تنتظر اللمعان! احجز موعدك الأول الآن.</p>
                 </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {appointments.map((app) => (
                <Card key={app.id} className="border-white/5 shadow-lg round-aesthetic hover:border-primary/20 transition-all bg-card/60 backdrop-blur-sm overflow-hidden group">
                   <div className="flex items-stretch">
                      <div className={`w-2 transition-all ${app.status === 'completed' ? 'bg-secondary' : 'bg-primary group-hover:w-4'}`}></div>
                      <CardContent className="p-8 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
                         <div className="flex flex-col justify-center space-y-2 text-right sm:order-last">
                            <div className="flex items-center justify-end gap-3 text-primary font-black text-xl">
                               <span>{new Date(app.appointmentDateTime).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                               <Calendar className="w-5 h-5" />
                            </div>
                            <div className="flex items-center justify-end gap-3 text-muted-foreground font-bold">
                               <span>{app.timeSlot}</span>
                               <Clock className="w-5 h-5" />
                            </div>
                         </div>
                         <div className="flex items-center gap-6">
                            <div className={`px-6 py-2 rounded-full text-sm font-black flex items-center gap-2 ${app.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}>
                               {app.status === 'pending' ? 'بانتظار التأكيد' : 'تم التأكيد'}
                               {app.status === 'pending' ? <Clock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            </div>
                            <div className="text-sm font-black text-primary bg-primary/5 px-4 py-2 rounded-xl border border-primary/10">
                               #{app.id.substring(0, 6).toUpperCase()}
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
