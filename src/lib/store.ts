
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  name: string;
  phone: string;
  carModel: string;
  location: string;
}

export interface Booking {
  id: string;
  userId: string;
  date: string;
  timeSlot: string;
  status: 'confirmed' | 'pending';
}

interface AppState {
  user: User | null;
  bookings: Booking[];
  setUser: (user: User) => void;
  addBooking: (booking: Booking) => void;
  logout: () => void;
}

// Minimalist zustand-like structure using vanilla React if needed, 
// but we'll use a local storage helper for simplicity in this NextJS app.

export const useAppStore = () => {
  // Mock store using localStorage directly to avoid external deps if needed
  // But for better DX we'll just implement the logic here.
  return {
    getUser: (): User | null => {
      if (typeof window === 'undefined') return null;
      const data = localStorage.getItem('carwash_user');
      return data ? JSON.parse(data) : null;
    },
    setUser: (user: User) => {
      localStorage.setItem('carwash_user', JSON.stringify(user));
    },
    getBookings: (): Booking[] => {
      if (typeof window === 'undefined') return [];
      const data = localStorage.getItem('carwash_bookings');
      return data ? JSON.parse(data) : [];
    },
    addBooking: (booking: Booking) => {
      const current = JSON.parse(localStorage.getItem('carwash_bookings') || '[]');
      localStorage.setItem('carwash_bookings', JSON.stringify([...current, booking]));
    },
    logout: () => {
      localStorage.removeItem('carwash_user');
      localStorage.removeItem('carwash_bookings');
    }
  };
};
