// Working Hours Types
export interface WorkingHours {
  id: string;
  userId: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startTime: string; // HH:mm format (e.g., "09:00")
  endTime: string; // HH:mm format (e.g., "17:00")
  isEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkingHoursInput {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isEnabled: boolean;
}

export interface WorkingHoursUpdate {
  startTime?: string;
  endTime?: string;
  isEnabled?: boolean;
}

// Busy Period Types
export interface BusyPeriod {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  reason?: string | null;
  isRecurring: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusyPeriodInput {
  startTime: Date;
  endTime: Date;
  reason?: string;
  isRecurring?: boolean;
}

// Break Settings Types
export interface BreakSettings {
  breakEnabled: boolean;
  breakStartTime: string; // HH:mm format (e.g., "13:00")
  breakEndTime: string; // HH:mm format (e.g., "14:00")
}

// Availability Settings (combined view)
export interface AvailabilitySettings {
  workingHours: WorkingHours[];
  busyPeriods: BusyPeriod[];
}

// Time Slot for availability checking
export interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  reason?: string; // Why it's unavailable (e.g., "Outside working hours", "Busy period", "Google Calendar event")
}

// Merged availability (combines local settings + Google Calendar)
export interface MergedAvailability {
  slots: TimeSlot[];
  workingHours: WorkingHours[];
  busyPeriods: BusyPeriod[];
  calendarEvents?: GoogleCalendarEvent[];
}

// Google Calendar Event (simplified)
interface GoogleCalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
}

// Day of week constants
export const DAY_OF_WEEK = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
} as const;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

// Default working hours (Mon-Fri, 9am-6pm)
export const DEFAULT_WORKING_HOURS: Omit<WorkingHoursInput, "userId">[] = [
  {
    dayOfWeek: DAY_OF_WEEK.MONDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: true,
  },
  {
    dayOfWeek: DAY_OF_WEEK.TUESDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: true,
  },
  {
    dayOfWeek: DAY_OF_WEEK.WEDNESDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: true,
  },
  {
    dayOfWeek: DAY_OF_WEEK.THURSDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: true,
  },
  {
    dayOfWeek: DAY_OF_WEEK.FRIDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: true,
  },
  {
    dayOfWeek: DAY_OF_WEEK.SATURDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: false,
  },
  {
    dayOfWeek: DAY_OF_WEEK.SUNDAY,
    startTime: "09:00",
    endTime: "18:00",
    isEnabled: false,
  },
];
