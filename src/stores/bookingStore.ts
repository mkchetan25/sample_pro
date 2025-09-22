import { create } from 'zustand';
import type { 
  TrainSearchParams, 
  TrainSearchResult, 
  Schedule, 
  BookingForm,
  PassengerForm 
} from '@/types';

interface BookingState {
  currentBooking: Partial<BookingForm> | null;
  searchResults: TrainSearchResult[];
  selectedSchedule: Schedule | null;
  isSearching: boolean;
  searchError: string | null;
}

interface BookingActions {
  setCurrentBooking: (booking: Partial<BookingForm> | null) => void;
  updateCurrentBooking: (updates: Partial<BookingForm>) => void;
  setSearchResults: (results: TrainSearchResult[]) => void;
  setSelectedSchedule: (schedule: Schedule | null) => void;
  setSearching: (searching: boolean) => void;
  setSearchError: (error: string | null) => void;
  addPassenger: (passenger: PassengerForm) => void;
  updatePassenger: (index: number, passenger: Partial<PassengerForm>) => void;
  removePassenger: (index: number) => void;
  clearBooking: () => void;
  clearSearch: () => void;
}

type BookingStore = BookingState & BookingActions;

export const useBookingStore = create<BookingStore>((set, get) => ({
  // Initial state
  currentBooking: null,
  searchResults: [],
  selectedSchedule: null,
  isSearching: false,
  searchError: null,

  // Actions
  setCurrentBooking: (booking) => {
    set({ currentBooking: booking });
  },

  updateCurrentBooking: (updates) => {
    const current = get().currentBooking;
    if (current) {
      set({ 
        currentBooking: { 
          ...current, 
          ...updates 
        } 
      });
    }
  },

  setSearchResults: (results) => {
    set({ searchResults: results });
  },

  setSelectedSchedule: (schedule) => {
    set({ selectedSchedule: schedule });
  },

  setSearching: (searching) => {
    set({ isSearching: searching });
  },

  setSearchError: (error) => {
    set({ searchError: error });
  },

  addPassenger: (passenger) => {
    const current = get().currentBooking;
    if (current) {
      const passengers = current.passengers || [];
      set({
        currentBooking: {
          ...current,
          passengers: [...passengers, passenger],
          passenger_count: passengers.length + 1,
        },
      });
    }
  },

  updatePassenger: (index, updates) => {
    const current = get().currentBooking;
    if (current && current.passengers) {
      const passengers = [...current.passengers];
      passengers[index] = { ...passengers[index], ...updates };
      set({
        currentBooking: {
          ...current,
          passengers,
        },
      });
    }
  },

  removePassenger: (index) => {
    const current = get().currentBooking;
    if (current && current.passengers) {
      const passengers = current.passengers.filter((_, i) => i !== index);
      set({
        currentBooking: {
          ...current,
          passengers,
          passenger_count: passengers.length,
        },
      });
    }
  },

  clearBooking: () => {
    set({
      currentBooking: null,
      selectedSchedule: null,
    });
  },

  clearSearch: () => {
    set({
      searchResults: [],
      selectedSchedule: null,
      searchError: null,
    });
  },
}));
