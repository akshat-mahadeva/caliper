"use server";

import { prisma } from "@/lib/db";
import { validateOrThrow } from "@/lib/validations";
import {
  workingHoursInputSchema,
  workingHoursUpdateSchema,
  busyPeriodInputSchema,
  breakSettingsSchema,
} from "@/lib/validations";
import type {
  WorkingHoursInput,
  WorkingHoursUpdate,
  BusyPeriodInput,
  BreakSettings,
} from "@/types/availability.type";
import {
  isValidTimeRange,
  getDefaultWorkingHoursInput,
} from "@/lib/availability-utils";
import { revalidatePath } from "next/cache";

// ============================================
// Working Hours Actions
// ============================================

/**
 * Get all working hours for a user
 */
export async function getWorkingHours(userId: string) {
  try {
    const workingHours = await prisma.workingHours.findMany({
      where: { userId },
      orderBy: { dayOfWeek: "asc" },
    });

    // If user has no working hours, initialize defaults
    if (workingHours.length === 0) {
      return await initializeDefaultWorkingHours(userId);
    }

    return { success: true, data: workingHours };
  } catch (error) {
    console.error("Error fetching working hours:", error);
    return { success: false, error: "Failed to fetch working hours" };
  }
}

/**
 * Set working hours for a specific day (creates or updates)
 */
export async function setWorkingHours(
  userId: string,
  input: WorkingHoursInput
) {
  try {
    const validated = validateOrThrow(workingHoursInputSchema, input);

    // Validate time range
    if (!isValidTimeRange(validated.startTime, validated.endTime)) {
      return { success: false, error: "End time must be after start time" };
    }

    const workingHours = await prisma.workingHours.upsert({
      where: {
        userId_dayOfWeek: {
          userId,
          dayOfWeek: validated.dayOfWeek,
        },
      },
      update: {
        startTime: validated.startTime,
        endTime: validated.endTime,
        isEnabled: validated.isEnabled,
      },
      create: {
        userId,
        dayOfWeek: validated.dayOfWeek,
        startTime: validated.startTime,
        endTime: validated.endTime,
        isEnabled: validated.isEnabled,
      },
    });

    revalidatePath("/settings");
    return { success: true, data: workingHours };
  } catch (error) {
    console.error("Error setting working hours:", error);
    return { success: false, error: "Failed to set working hours" };
  }
}

/**
 * Update specific fields of working hours for a day
 */
export async function updateWorkingHours(
  userId: string,
  dayOfWeek: number,
  update: WorkingHoursUpdate
) {
  try {
    const validated = validateOrThrow(workingHoursUpdateSchema, update);

    // If both times are being updated, validate range
    if (validated.startTime && validated.endTime) {
      if (!isValidTimeRange(validated.startTime, validated.endTime)) {
        return { success: false, error: "End time must be after start time" };
      }
    }

    const existing = await prisma.workingHours.findUnique({
      where: {
        userId_dayOfWeek: { userId, dayOfWeek },
      },
    });

    if (!existing) {
      return { success: false, error: "Working hours not found for this day" };
    }

    // If only one time is being updated, validate against existing
    if (validated.startTime && !validated.endTime) {
      if (!isValidTimeRange(validated.startTime, existing.endTime)) {
        return { success: false, error: "Start time must be before end time" };
      }
    }
    if (!validated.startTime && validated.endTime) {
      if (!isValidTimeRange(existing.startTime, validated.endTime)) {
        return { success: false, error: "End time must be after start time" };
      }
    }

    const workingHours = await prisma.workingHours.update({
      where: {
        userId_dayOfWeek: { userId, dayOfWeek },
      },
      data: validated,
    });

    revalidatePath("/settings");
    return { success: true, data: workingHours };
  } catch (error) {
    console.error("Error updating working hours:", error);
    return { success: false, error: "Failed to update working hours" };
  }
}

/**
 * Delete working hours for a specific day
 */
export async function deleteWorkingHours(userId: string, dayOfWeek: number) {
  try {
    await prisma.workingHours.delete({
      where: {
        userId_dayOfWeek: { userId, dayOfWeek },
      },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    console.error("Error deleting working hours:", error);
    return { success: false, error: "Failed to delete working hours" };
  }
}

/**
 * Initialize default working hours for a new user (Mon-Fri, 9am-6pm)
 */
export async function initializeDefaultWorkingHours(userId: string) {
  try {
    const defaultHours = getDefaultWorkingHoursInput();

    const workingHours = await prisma.$transaction(
      defaultHours.map((wh) =>
        prisma.workingHours.create({
          data: {
            userId,
            dayOfWeek: wh.dayOfWeek,
            startTime: wh.startTime,
            endTime: wh.endTime,
            isEnabled: wh.isEnabled,
          },
        })
      )
    );

    revalidatePath("/settings");
    return { success: true, data: workingHours };
  } catch (error) {
    console.error("Error initializing default working hours:", error);
    return {
      success: false,
      error: "Failed to initialize default working hours",
    };
  }
}

// ============================================
// Busy Periods Actions
// ============================================

/**
 * Get all busy periods for a user
 */
export async function getBusyPeriods(
  userId: string,
  startDate?: Date,
  endDate?: Date
) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { userId };

    if (startDate || endDate) {
      where.AND = [];
      if (startDate) {
        where.AND.push({ endTime: { gte: startDate } });
      }
      if (endDate) {
        where.AND.push({ startTime: { lte: endDate } });
      }
    }

    const busyPeriods = await prisma.busyPeriod.findMany({
      where,
      orderBy: { startTime: "asc" },
    });

    return { success: true, data: busyPeriods };
  } catch (error) {
    console.error("Error fetching busy periods:", error);
    return { success: false, error: "Failed to fetch busy periods" };
  }
}

/**
 * Add a new busy period
 */
export async function addBusyPeriod(userId: string, input: BusyPeriodInput) {
  try {
    const validated = validateOrThrow(busyPeriodInputSchema, input);

    // Validate time range
    if (validated.startTime >= validated.endTime) {
      return { success: false, error: "End time must be after start time" };
    }

    const busyPeriod = await prisma.busyPeriod.create({
      data: {
        userId,
        startTime: validated.startTime,
        endTime: validated.endTime,
        reason: validated.reason,
        isRecurring: validated.isRecurring || false,
      },
    });

    revalidatePath("/settings");
    return { success: true, data: busyPeriod };
  } catch (error) {
    console.error("Error adding busy period:", error);
    return { success: false, error: "Failed to add busy period" };
  }
}

/**
 * Update a busy period
 */
export async function updateBusyPeriod(
  busyPeriodId: string,
  userId: string,
  input: Partial<BusyPeriodInput>
) {
  try {
    // Verify ownership
    const existing = await prisma.busyPeriod.findUnique({
      where: { id: busyPeriodId },
    });

    if (!existing || existing.userId !== userId) {
      return { success: false, error: "Busy period not found" };
    }

    const busyPeriod = await prisma.busyPeriod.update({
      where: { id: busyPeriodId },
      data: input,
    });

    revalidatePath("/settings");
    return { success: true, data: busyPeriod };
  } catch (error) {
    console.error("Error updating busy period:", error);
    return { success: false, error: "Failed to update busy period" };
  }
}

/**
 * Delete a busy period
 */
export async function deleteBusyPeriod(busyPeriodId: string, userId: string) {
  try {
    // Verify ownership
    const existing = await prisma.busyPeriod.findUnique({
      where: { id: busyPeriodId },
    });

    if (!existing || existing.userId !== userId) {
      return { success: false, error: "Busy period not found" };
    }

    await prisma.busyPeriod.delete({
      where: { id: busyPeriodId },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    console.error("Error deleting busy period:", error);
    return { success: false, error: "Failed to delete busy period" };
  }
}

/**
 * Get combined availability settings (working hours + busy periods)
 */
export async function getAvailabilitySettings(userId: string) {
  try {
    const [workingHoursResult, busyPeriodsResult] = await Promise.all([
      getWorkingHours(userId),
      getBusyPeriods(userId),
    ]);

    if (!workingHoursResult.success || !busyPeriodsResult.success) {
      return {
        success: false,
        error: "Failed to fetch availability settings",
      };
    }

    return {
      success: true,
      data: {
        workingHours: workingHoursResult.data,
        busyPeriods: busyPeriodsResult.data,
      },
    };
  } catch (error) {
    console.error("Error fetching availability settings:", error);
    return { success: false, error: "Failed to fetch availability settings" };
  }
}

// ============================================
// Daily Break Settings Actions
// ============================================

/**
 * Get daily break settings for a user
 */
export async function getBreakSettings(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        breakEnabled: true,
        breakStartTime: true,
        breakEndTime: true,
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    return { success: true, data: user };
  } catch (error) {
    console.error("Error fetching break settings:", error);
    return { success: false, error: "Failed to fetch break settings" };
  }
}

/**
 * Update daily break settings for a user
 */
export async function updateBreakSettings(
  userId: string,
  input: BreakSettings
) {
  try {
    const validated = validateOrThrow(breakSettingsSchema, input);

    // Validate time range
    if (!isValidTimeRange(validated.breakStartTime, validated.breakEndTime)) {
      return {
        success: false,
        error: "Break end time must be after start time",
      };
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        breakEnabled: validated.breakEnabled,
        breakStartTime: validated.breakStartTime,
        breakEndTime: validated.breakEndTime,
      },
      select: {
        breakEnabled: true,
        breakStartTime: true,
        breakEndTime: true,
      },
    });

    revalidatePath("/settings");
    return { success: true, data: user };
  } catch (error) {
    console.error("Error updating break settings:", error);
    return { success: false, error: "Failed to update break settings" };
  }
}
