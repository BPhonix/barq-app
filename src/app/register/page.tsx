"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Loader2, Car, MapPin, User, Phone, Lock, AlertTriangle, Mail, Navigation } from "lucide-react";
import { validateLocation } from "@/ai/flows/ai-location-validation";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useFirestore } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

const registerSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون أكثر من حرفين"),
  email: z.string().email("يرجى إدخل بريد إلكتروني صحيح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  phone: z.string().regex(/^\d{10,14}$/, "يرجى إدخال رقم هاتف صحيح"),
  carModel: z.string().min(2, "يرجى تحديد موديل السيارة"),
  location: z.string().min(5, "يرجى تحديد الموقع بدقة"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<{ isValid: boolean; suggested?: string; reasoning?: string } | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const handleGPSLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "متصفحك لا يدعم تحديد الموقع الجغرافي.",
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const locationString = `موقع GPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        setValue("location", locationString);
        setIsLocating(false);
        toast({
          title: "تم تحديد الموقع",
          description: "تم الحصول على إحداثيات موقعك الحالي بنجاح.",
        });
        // Clear any previous location errors
        setLocationStatus({ isValid: true });
      },
      (error) => {
        setIsLocating(false);
        console.error(error);
        toast({
          variant: "destructive",
          title: "فشل تحديد الموقع",
          description: "يرجى تفعيل الـ GPS والسماح للمتصفح بالوصول لموقعك.",
        });
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const onSubmit = async (data: RegisterValues) => {
    setIsLoading(true);
    
    // Final check for location quality if not GPS
    if (!data.location.startsWith("موقع GPS:")) {
      try {
        const result = await validateLocation({ location: data.location });
        if (!result.isValid) {
          setLocationStatus({
            isValid: result.isValid,
            suggested: result.suggestedLocation,
            reasoning: result.reasoning
          });
          toast({
            variant: "destructive",
            title: "موقع غير دقيق",
            description: "يرجى التأكد من كتابة العنوان بشكل صحيح أو استخدام GPS.",
          });
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.warn("Location AI validation skipped due to error", e);
      }
    }

    try {
      // 1. Create Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // 2. Create Firestore User Profile
      const userDocRef = doc(db, "users", user.uid);
      const userData = {
        id: user.uid,
        authId: user.uid,
        fullName: data.name,
        email: data.email,
        phoneNumber: data.phone,
        carModel: data.carModel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(userDocRef, userData);

      // 3. Create initial location
      const locationDocRef = doc(db, "users", user.uid, "locations", "default");
      await setDoc(locationDocRef, {
        id: "default",
        userId: user.uid,
        addressText: data.location,
        verifiedByAI: !data.location.startsWith("موقع GPS:"),
        isGPS: data.location.startsWith("موقع GPS:"),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast({
        title: "تم التسجيل بنجاح",
        description: "مرحباً بك في BARQ لغسيل السيارات!",
      });

      router.push("/booking");
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "خطأ في التسجيل",
        description: error.message || "حدث خطأ غير متوقع",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-background relative overflow-hidden text-right" dir="rtl">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      
      <Card className="w-full max-w-lg shadow-2xl round-aesthetic border-none glass-card relative z-10">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl font-bold text-primary">إنشاء حساب جديد</CardTitle>
          <CardDescription>انضم إلى BARQ واحصل على أفضل خدمة لسيارتك</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 justify-end"><User className="w-4 h-4 text-primary" /> الاسم بالكامل</Label>
              <Input id="name" {...register("name")} className="rounded-xl h-12 text-right" placeholder="أدخل اسمك" />
              {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 justify-end"><Mail className="w-4 h-4 text-primary" /> البريد الإلكتروني</Label>
              <Input id="email" type="email" {...register("email")} className="rounded-xl h-12 text-right" placeholder="example@mail.com" />
              {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2 justify-end"><Phone className="w-4 h-4 text-primary" /> رقم الموبايل</Label>
              <Input id="phone" {...register("phone")} className="rounded-xl h-12 text-right" placeholder="01XXXXXXXX" />
              {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="carModel" className="flex items-center gap-2 justify-end"><Car className="w-4 h-4 text-primary" /> موديل السيارة</Label>
              <Input id="carModel" {...register("carModel")} className="rounded-xl h-12 text-right" placeholder="مثال: تويوتا كامري 2024" />
              {errors.carModel && <p className="text-destructive text-sm">{errors.carModel.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="flex items-center gap-2 justify-end"><MapPin className="w-4 h-4 text-primary" /> الموقع / العنوان</Label>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={handleGPSLocation}
                  disabled={isLocating}
                  className="rounded-xl h-12 whitespace-nowrap gap-2 flex-1"
                >
                  {isLocating ? <Loader2 className="animate-spin w-4 h-4" /> : <Navigation className="w-4 h-4" />}
                  تحديد موقعي
                </Button>
                <Input id="location" {...register("location")} className="rounded-xl h-12 text-right flex-[2]" placeholder="أو اكتب العنوان هنا" />
              </div>
              {errors.location && <p className="text-destructive text-sm">{errors.location.message}</p>}
              
              {locationStatus && !locationStatus.isValid && !watch("location").startsWith("موقع GPS:") && (
                <div className="bg-destructive/5 p-3 rounded-xl border border-destructive/20 mt-2">
                   <div className="flex items-start gap-2 text-destructive">
                      <AlertTriangle className="w-4 h-4 mt-1" />
                      <div className="text-sm">
                        <p className="font-bold">هل تقصد: {locationStatus.suggested}؟</p>
                        <p className="opacity-80 mt-1">{locationStatus.reasoning}</p>
                        <Button 
                          type="button" 
                          variant="link" 
                          className="h-auto p-0 mt-2 text-destructive font-bold underline"
                          onClick={() => {
                            setValue("location", locationStatus.suggested || "");
                            setLocationStatus({ isValid: true });
                          }}
                        >
                          تحديث العنوان تلقائياً
                        </Button>
                      </div>
                   </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2 justify-end"><Lock className="w-4 h-4 text-primary" /> كلمة المرور</Label>
              <Input id="password" type="password" {...register("password")} className="rounded-xl h-12 text-right" placeholder="••••••••" />
              {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full h-14 text-lg font-bold rounded-xl bg-primary hover:bg-primary/90 mt-6 shadow-lg shadow-primary/20" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : "إكمال التسجيل"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
           <p className="text-muted-foreground text-sm">لديك حساب بالفعل؟ <Button variant="link" onClick={() => router.push("/")}>سجل دخول</Button></p>
        </CardFooter>
      </Card>
    </div>
  );
}
