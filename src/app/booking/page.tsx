
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Calendar as CalendarIcon, Clock, CheckCircle, ArrowRight, Sparkles, MapPin, Loader2, Phone, Car } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastBookingId, setLastBookingId] = useState<string | null>(null);
  
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid);
  }, [db, user]);

  const locationDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "users", user.uid, "locations", "default");
  }, [db, user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);
  const { data: locationData } = useDoc(locationDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/register");
    }
  }, [user, isUserLoading, router]);

  const timeSlots = [
    "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", 
    "08:00 PM", "09:00 PM", "10:00 PM", "11:00 PM", "12:00 AM", 
    "01:00 AM", "02:00 AM"
  ];

  const handleBooking = async () => {
    if (!selectedDate || !selectedSlot || !user || !userData) {
      toast({
        variant: "destructive",
        title: "خطأ في الحجز",
        description: "يرجى اختيار التاريخ والوقت المفضل والتأكد من بيانات ملفك الشخصي.",
      });
      return;
    }

    setIsBooking(true);
    
    try {
      const appointmentsRef = collection(db, "users", user.uid, "appointments");
      const newAppointment = {
        userId: user.uid,
        userName: userData.fullName,
        userPhone: userData.phoneNumber,
        userEmail: userData.email,
        addressText: locationData?.addressText || "لم يتم تحديد عنوان",
        appointmentDateTime: selectedDate.toISOString(),
        timeSlot: selectedSlot,
        carModelUsed: userData.carModel || "غير محدد",
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(appointmentsRef, newAppointment);
      setLastBookingId(docRef.id.substring(0, 8).toUpperCase());
      setIsSuccess(true);
      toast({
        title: "تم الحجز بنجاح",
        description: `سيتم التواصل معك على الرقم ${userData.phoneNumber} لتأكيد الموعد.`,
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "فشل الحجز",
        description: error.message || "حدث خطأ أثناء محاولة الحجز.",
      });
    } finally {
      setIsBooking(false);
    }
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background text-right" dir="rtl">
        <Card className="w-full max-w-lg text-center p-8 round-aesthetic border-none gold-shadow glass-card space-y-6">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto border border-primary/30">
             <CheckCircle className="w-16 h-16 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-primary">تم تأكيد حجزك!</h1>
            <p className="text-muted-foreground font-medium">سيصلك فريق BARQ في الموعد المحدد لتقديم أفضل خدمة.</p>
          </div>
          <div className="p-6 bg-white/5 rounded-2xl space-y-3 text-right border border-white/5">
             <div className="flex justify-between font-black border-b border-white/10 pb-3">
                <span className="text-muted-foreground">رقم الحجز:</span>
                <span className="text-primary font-mono tracking-widest text-lg">{lastBookingId}</span>
             </div>
             <div className="flex justify-between pt-2">
                <span className="text-muted-foreground">التاريخ:</span>
                <span className="font-bold">{selectedDate?.toLocaleDateString('ar-EG')}</span>
             </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">الوقت:</span>
                <span className="font-bold">{selectedSlot}</span>
             </div>
             <div className="flex justify-between text-primary font-black border-t border-white/10 pt-3">
                <span>رقم التواصل:</span>
                <span>{userData?.phoneNumber}</span>
             </div>
          </div>
          <Button onClick={() => router.push("/profile")} className="w-full h-14 rounded-xl text-lg font-black bg-primary shadow-xl gold-shadow">
            عرض حجوزاتي
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 space-y-8 bg-background max-w-6xl mx-auto text-right" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => router.push("/")} className="rounded-full gap-2 text-muted-foreground hover:text-primary">
           <ArrowRight className="w-4 h-4" /> العودة
        </Button>
        <div className="text-right">
           <h1 className="text-3xl font-black text-primary">جدولة موعد</h1>
           <p className="text-muted-foreground italic font-medium">احصل على غسيل احترافي في وقتك المفضل</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Card className="lg:col-span-5 border-white/5 bg-card/50 shadow-2xl round-aesthetic overflow-hidden">
          <CardHeader className="bg-primary text-background p-6">
            <CardTitle className="flex items-center gap-2 text-xl font-black justify-end"><CalendarIcon className="w-5 h-5" /> اختر التاريخ</CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex justify-center bg-card">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border-none text-foreground"
              classNames={{
                day_selected: "bg-primary text-background hover:bg-primary/90",
                day_today: "bg-white/10 text-primary font-black",
              }}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <Card className="border-white/5 bg-card/50 shadow-2xl round-aesthetic">
            <CardHeader className="bg-secondary text-foreground p-6 rounded-t-2xl border-b border-white/5">
              <CardTitle className="flex items-center gap-2 text-xl font-black justify-end"><Clock className="w-5 h-5 text-primary" /> المواعيد المتاحة</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-6 font-medium">أوقات العمل لدينا من الساعة 3:00 عصراً وحتى 2:00 صباحاً</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {timeSlots.map((slot) => (
                  <Button
                    key={slot}
                    variant={selectedSlot === slot ? "default" : "outline"}
                    className={`h-14 rounded-xl text-lg font-black border-2 transition-all ${
                      selectedSlot === slot 
                        ? 'bg-primary border-primary shadow-[0_0_15px_rgba(255,215,0,0.2)] text-background' 
                        : 'border-white/10 hover:border-primary hover:text-primary bg-transparent text-muted-foreground'
                    }`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/10 shadow-2xl round-aesthetic bg-card/80 backdrop-blur-sm border border-primary/5">
            <CardContent className="p-8">
               <div className="flex items-center gap-6 text-right justify-end">
                  <div className="space-y-1">
                     <h3 className="font-black text-xl text-primary">ملخص الطلب</h3>
                     <div className="flex items-center gap-2 justify-end text-foreground font-bold">
                        <span>{userData?.carModel}</span>
                        <Car className="w-4 h-4 text-primary" />
                     </div>
                     <div className="flex items-center gap-2 justify-end text-muted-foreground font-medium">
                        <span>{locationData?.addressText || "جاري تحميل العنوان..."}</span>
                        <MapPin className="w-4 h-4 text-primary" />
                     </div>
                  </div>
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20">
                     <Sparkles className="w-8 h-8 text-primary" />
                  </div>
               </div>
            </CardContent>
            <CardFooter className="p-8 pt-0">
               <Button 
                onClick={handleBooking} 
                disabled={isBooking || !selectedSlot} 
                className="w-full h-16 text-2xl font-black bg-primary hover:bg-primary/90 rounded-2xl shadow-2xl gold-shadow transition-transform active:scale-95 text-background"
               >
                 {isBooking ? <Loader2 className="animate-spin" /> : "تأكيد الحجز الآن"}
               </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
