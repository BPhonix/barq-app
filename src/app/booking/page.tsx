"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Calendar as CalendarIcon, Clock, CheckCircle, ArrowRight, Sparkles, MapPin, Loader2, Phone } from "lucide-react";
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

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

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
        serviceLocationId: "default",
        appointmentDateTime: selectedDate.toISOString(),
        timeSlot: selectedSlot,
        carModelUsed: userData.carModel || "Unspecified",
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background text-right">
        <Card className="w-full max-w-lg text-center p-8 round-aesthetic border-none shadow-2xl glass-card space-y-6">
          <div className="w-24 h-24 bg-secondary/20 rounded-full flex items-center justify-center mx-auto">
             <CheckCircle className="w-16 h-16 text-secondary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-primary">تم تأكيد حجزك!</h1>
            <p className="text-muted-foreground">سيصلك فريق BARQ في الموعد المحدد لتقديم أفضل خدمة.</p>
          </div>
          <div className="p-4 bg-primary/5 rounded-2xl space-y-2 text-right">
             <div className="flex justify-between font-bold border-b border-primary/10 pb-2">
                <span>رقم الحجز:</span>
                <span className="text-primary font-mono tracking-widest">{lastBookingId}</span>
             </div>
             <div className="flex justify-between pt-2">
                <span>التاريخ:</span>
                <span>{selectedDate?.toLocaleDateString('ar-EG')}</span>
             </div>
             <div className="flex justify-between">
                <span>الوقت:</span>
                <span>{selectedSlot}</span>
             </div>
             <div className="flex justify-between text-secondary font-bold">
                <span>رقم التواصل:</span>
                <span>{userData?.phoneNumber}</span>
             </div>
          </div>
          <Button onClick={() => router.push("/")} className="w-full h-14 rounded-xl text-lg font-bold bg-primary shadow-lg shadow-primary/20">
            العودة للرئيسية
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 space-y-8 bg-background max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => router.push("/")} className="rounded-full gap-2">
           <ArrowRight className="w-4 h-4" /> العودة
        </Button>
        <div className="text-right">
           <h1 className="text-3xl font-bold text-primary">جدولة موعد</h1>
           <p className="text-muted-foreground italic">احصل على غسيل احترافي في وقتك المفضل</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-5 border-none shadow-xl round-aesthetic overflow-hidden">
          <CardHeader className="bg-primary text-white p-6">
            <CardTitle className="flex items-center gap-2"><CalendarIcon className="w-5 h-5" /> اختر التاريخ</CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border-none"
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <Card className="border-none shadow-xl round-aesthetic">
            <CardHeader className="bg-secondary text-white p-6 rounded-t-2xl">
              <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5" /> المواعيد المتاحة</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-4">أوقات العمل لدينا من الساعة 3:00 عصراً وحتى 2:00 صباحاً</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {timeSlots.map((slot) => (
                  <Button
                    key={slot}
                    variant={selectedSlot === slot ? "default" : "outline"}
                    className={`h-14 rounded-xl text-lg font-bold border-2 ${selectedSlot === slot ? 'bg-primary border-primary shadow-md' : 'hover:border-primary hover:text-primary transition-all'}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl round-aesthetic bg-white/60 backdrop-blur-sm">
            <CardContent className="p-6">
               <div className="flex items-center gap-4 text-right justify-end">
                  <div>
                     <h3 className="font-bold text-lg text-primary">ملخص الطلب</h3>
                     <p className="text-muted-foreground">غسيل شامل لسيارة {userData?.carModel}</p>
                     <p className="text-sm text-secondary font-medium">رقم التواصل: {userData?.phoneNumber}</p>
                  </div>
                  <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center shrink-0">
                     <Sparkles className="w-6 h-6 text-secondary" />
                  </div>
               </div>
            </CardContent>
            <CardFooter className="p-6 pt-0">
               <Button 
                onClick={handleBooking} 
                disabled={isBooking || !selectedSlot} 
                className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90 rounded-2xl shadow-xl shadow-primary/20"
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
