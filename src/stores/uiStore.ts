import { create } from 'zustand';

type CalendarView = 'month' | 'week' | 'list';
type SportFilter = 'all' | 'swimming' | 'cycling' | 'running';

interface UIState {
  calendarView: CalendarView;
  sportFilter: SportFilter;
  selectedDate: string;
  isDarkMode: boolean;

  setCalendarView: (view: CalendarView) => void;
  setSportFilter: (filter: SportFilter) => void;
  setSelectedDate: (date: string) => void;
  setIsDarkMode: (isDark: boolean) => void;
}

const today = new Date().toISOString().split('T')[0];

export const useUIStore = create<UIState>((set) => ({
  calendarView: 'list',
  sportFilter: 'all',
  selectedDate: today,
  isDarkMode: false,

  setCalendarView: (calendarView) => set({ calendarView }),
  setSportFilter: (sportFilter) => set({ sportFilter }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setIsDarkMode: (isDarkMode) => set({ isDarkMode }),
}));
