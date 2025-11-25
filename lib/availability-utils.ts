import {
  WorkingHours,
  BusyPeriod,
  TimeSlot,
  DEFAULT_WORKING_HOURS,
  WorkingHoursInput,
} from "@/types/availability.type";

/**
 * Check if a given date/time falls within working hours for a specific day
 */
export function isWithinWorkingHours(
  date: Date,
  workingHours: WorkingHours[]
): { isWithin: boolean; workingHour?: WorkingHours } {
  const dayOfWeek = date.getDay();
  const timeString = date.toTimeString().slice(0, 5); // HH:mm format

  const daySchedule = workingHours.find(
    (wh) => wh.dayOfWeek === dayOfWeek && wh.isEnabled
  );

  if (!daySchedule) {
    return { isWithin: false };
  }

  const isWithin =
    timeString >= daySchedule.startTime && timeString <= daySchedule.endTime;
  return { isWithin, workingHour: daySchedule };
}

/**
 * Check if a date range overlaps with any busy periods
 */
export function hasConflictWithBusyPeriods(
  startTime: Date,
  endTime: Date,
  busyPeriods: BusyPeriod[]
): { hasConflict: boolean; conflictingPeriods: BusyPeriod[] } {
  const conflictingPeriods = busyPeriods.filter((bp) => {
    const bpStart = new Date(bp.startTime);
    const bpEnd = new Date(bp.endTime);

    // Check for any overlap
    return startTime < bpEnd && endTime > bpStart;
  });

  return {
    hasConflict: conflictingPeriods.length > 0,
    conflictingPeriods,
  };
}

/**
 * Generate available time slots for a given date range
 * considering working hours, busy periods, daily break, and optionally Google Calendar events
 */
export function getAvailableSlots(
  startDate: Date,
  endDate: Date,
  workingHours: WorkingHours[],
  busyPeriods: BusyPeriod[],
  slotDurationMinutes: number = 60,
  calendarEvents?: Array<{ start: string; end: string; summary: string }>,
  breakSettings?: {
    breakEnabled: boolean;
    breakStartTime: string;
    breakEndTime: string;
  }
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const currentDate = new Date(startDate);

  while (currentDate < endDate) {
    const dayOfWeek = currentDate.getDay();
    const daySchedule = workingHours.find(
      (wh) => wh.dayOfWeek === dayOfWeek && wh.isEnabled
    );

    if (daySchedule) {
      // Parse working hours for this day
      const [startHour, startMinute] = daySchedule.startTime
        .split(":")
        .map(Number);
      const [endHour, endMinute] = daySchedule.endTime.split(":").map(Number);

      const dayStart = new Date(currentDate);
      dayStart.setHours(startHour, startMinute, 0, 0);

      const dayEnd = new Date(currentDate);
      dayEnd.setHours(endHour, endMinute, 0, 0);

      // Generate slots for this day
      let slotStart = new Date(dayStart);
      while (slotStart < dayEnd) {
        const slotEnd = new Date(
          slotStart.getTime() + slotDurationMinutes * 60 * 1000
        );

        if (slotEnd > dayEnd) break;

        // Check if slot is within requested range
        if (slotStart >= startDate && slotEnd <= endDate) {
          // Check for conflicts
          const busyConflict = hasConflictWithBusyPeriods(
            slotStart,
            slotEnd,
            busyPeriods
          );

          let available = !busyConflict.hasConflict;
          let reason: string | undefined;

          if (busyConflict.hasConflict) {
            reason =
              busyConflict.conflictingPeriods[0]?.reason || "Busy period";
          }

          // Check daily break if enabled
          if (available && breakSettings?.breakEnabled) {
            const slotStartTime = slotStart.toTimeString().slice(0, 5);
            const slotEndTime = slotEnd.toTimeString().slice(0, 5);

            // Check if slot overlaps with break time
            const breakStart = breakSettings.breakStartTime;
            const breakEnd = breakSettings.breakEndTime;

            const overlapsBreak =
              slotStartTime < breakEnd && slotEndTime > breakStart;

            if (overlapsBreak) {
              available = false;
              reason = "Daily break";
            }
          }

          // Check calendar events if provided
          if (available && calendarEvents) {
            const eventConflict = calendarEvents.find((event) => {
              const eventStart = new Date(event.start);
              const eventEnd = new Date(event.end);
              return slotStart < eventEnd && slotEnd > eventStart;
            });

            if (eventConflict) {
              available = false;
              reason = `Google Calendar: ${eventConflict.summary}`;
            }
          }

          slots.push({
            start: new Date(slotStart),
            end: new Date(slotEnd),
            available,
            reason,
          });
        }

        slotStart = new Date(slotEnd);
      }
    }

    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
    currentDate.setHours(0, 0, 0, 0);
  }

  return slots;
}

/**
 * Initialize default working hours for a user (Mon-Fri, 9am-6pm)
 */
export function getDefaultWorkingHoursInput(): WorkingHoursInput[] {
  return DEFAULT_WORKING_HOURS.map((wh) => ({ ...wh }));
}

/**
 * Validate time string format (HH:mm)
 */
export function isValidTimeFormat(time: string): boolean {
  const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  return regex.test(time);
}

/**
 * Compare two time strings (HH:mm format)
 * Returns: -1 if time1 < time2, 0 if equal, 1 if time1 > time2
 */
export function compareTimeStrings(time1: string, time2: string): number {
  const [h1, m1] = time1.split(":").map(Number);
  const [h2, m2] = time2.split(":").map(Number);

  const minutes1 = h1 * 60 + m1;
  const minutes2 = h2 * 60 + m2;

  if (minutes1 < minutes2) return -1;
  if (minutes1 > minutes2) return 1;
  return 0;
}

/**
 * Validate that endTime is after startTime
 */
export function isValidTimeRange(startTime: string, endTime: string): boolean {
  return compareTimeStrings(startTime, endTime) < 0;
}

/**
 * Format time slot for display
 */
export function formatTimeSlot(slot: TimeSlot, timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${formatter.format(slot.start)} - ${formatter.format(slot.end)}`;
}

/**
 * Get the next available slot after a given date
 */
export function getNextAvailableSlot(
  afterDate: Date,
  workingHours: WorkingHours[],
  busyPeriods: BusyPeriod[],
  slotDurationMinutes: number = 60,
  searchDays: number = 14,
  breakSettings?: {
    breakEnabled: boolean;
    breakStartTime: string;
    breakEndTime: string;
  }
): TimeSlot | null {
  const endDate = new Date(afterDate);
  endDate.setDate(endDate.getDate() + searchDays);

  const slots = getAvailableSlots(
    afterDate,
    endDate,
    workingHours,
    busyPeriods,
    slotDurationMinutes,
    undefined,
    breakSettings
  );

  return slots.find((slot) => slot.available) || null;
}

/**
 * Merge overlapping or adjacent busy periods
 */
export function mergeBusyPeriods(periods: BusyPeriod[]): BusyPeriod[] {
  if (periods.length === 0) return [];

  // Sort by start time
  const sorted = [...periods].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const merged: BusyPeriod[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];

    const currentStart = new Date(current.startTime);
    const lastEnd = new Date(last.endTime);

    // If periods overlap or are adjacent, merge them
    if (currentStart <= lastEnd) {
      const currentEnd = new Date(current.endTime);
      if (currentEnd > lastEnd) {
        last.endTime = current.endTime;
      }
      // Combine reasons if both exist
      if (
        current.reason &&
        last.reason &&
        !last.reason.includes(current.reason)
      ) {
        last.reason = `${last.reason}, ${current.reason}`;
      }
    } else {
      merged.push(current);
    }
  }

  return merged;
}
