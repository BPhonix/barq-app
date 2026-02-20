"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User, Car, Calendar, MapPin, LogOut, Loader2, Clock, CheckCircle2, AlertCircle, ArrowRight, Phone } from "lucide-react";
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

  if (isUserLoading || isUserDataLoading || isAppsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 bg-background max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center mb-8">
        <Link href="/">
           <Button variant="ghost" className="rounded-full gap-2">
              <ArrowRight className="w-4 h-4" /> العودة للرئيسية
           </Button>
        </Link>
        <Button variant="destructive" onClick={handleLogout} className="rounded-full gap-2">
           <LogOut className="w-4 h-4" /> تسجيل الخروج
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* User Sidebar Info */}
        <div className="md:col-span-1 space-y-6">
          <Card className="border-none shadow-xl round-aesthetic overflow-hidden bg-primary text-white">
            <CardContent className="p-8 text-center space-y-4">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto">
                 <User className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{userData?.fullName}</h2>
                <p className="opacity-80 text-sm">{userData?.email}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg round-aesthetic bg-white">
            <CardContent className="p-6 space-y-4 text-right">
               <div className="flex items-center justify-end gap-3 text-primary font-medium">
                  <span>{userData?.carModel}</span>
                  <Car className="w-5 h-5" />
               </div>
               <div className="flex items-center justify-end gap-3 text-muted-foreground">
                  <span>{userData?.phoneNumber}</span>
                  <Phone className="w-5 h-5 text-secondary" />
               </div>
               {userData?.addressText && (
                  <div className="flex items-center justify-end gap-3 text-muted-foreground text-sm">
                    <span className="line-clamp-1">{userData.addressText}</span>
                    <MapPin className="w-5 h-5" />
                  </div>
               )}
            </CardContent>
          </Card>
        </div>

        {/* Appointments List */}
        <div className="md:col-span-2 space-y-6">
          <div className="text-right">
             <h1 className="text-3xl font-bold text-primary">حجوزاتي</h1>
             <p className="text-muted-foreground italic">تاريخ مواعيدك مع BARQ</p>
          </div>

          {!appointments || appointments.length === 0 ? (
            <Card className="border-dashed border-2 border-primary/20 bg-primary/5 round-aesthetic py-16">
              <CardContent className="flex flex-col items-center justify-center text-center space-y-4">
                 <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-8 h-8 text-primary opacity-40" />
                 </div>
                 <div>
                    <h3 className="text-xl font-bold text-primary">لا توجد حجوزات حتى الآن</h3>
                    <p className="text-muted-foreground mt-2">سيارتك تنتظر اللمعان! احجز موعدك الأول الآن.</p>
                 </div>
                 <Link href="/booking">
                   <Button className="rounded-full px-8 h-12 bg-primary hover:bg-primary/90">
                      احجز الآن
                   </Button>
                 </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {appointments.map((app) => (
                <Card key={app.id} className="border-none shadow-md round-aesthetic hover:shadow-lg transition-shadow bg-white overflow-hidden">
                   <div className="flex items-stretch">
                      <div className={`w-2 ${app.status === 'completed' ? 'bg-secondary' : 'bg-primary'}`}></div>
                      <CardContent className="p-6 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <div className="flex flex-col justify-center space-y-1 text-right sm:order-last">
                            <div className="flex items-center justify-end gap-2 text-primary font-bold">
                               <span>{new Date(app.appointmentDateTime).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                               <Calendar className="w-4 h-4" />
                            </div>
                            <div className="flex items-center justify-end gap-2 text-muted-foreground">
                               <span>{app.timeSlot}</span>
                               <Clock className="w-4 h-4" />
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 ${app.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                               {app.status === 'pending' ? 'بانتظار التأكيد' : 'تم التأكيد'}
                               {app.status === 'pending' ? <Clock className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                            </div>
                            <div className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-lg">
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
