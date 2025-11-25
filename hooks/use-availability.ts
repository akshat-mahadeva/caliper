import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWorkingHours,
  setWorkingHours,
  updateWorkingHours,
  deleteWorkingHours,
  initializeDefaultWorkingHours,
  getBusyPeriods,
  addBusyPeriod,
  updateBusyPeriod,
  deleteBusyPeriod,
  getAvailabilitySettings,
} from "@/actions/availability.actions";
import {
  WorkingHoursInput,
  WorkingHoursUpdate,
  BusyPeriodInput,
} from "@/types/availability.type";
import { toast } from "sonner";

// ============================================
// Working Hours Hooks
// ============================================

export function useWorkingHours(userId: string) {
  return useQuery({
    queryKey: ["workingHours", userId],
    queryFn: async () => {
      const result = await getWorkingHours(userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    enabled: !!userId,
  });
}

export function useSetWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      input,
    }: {
      userId: string;
      input: WorkingHoursInput;
    }) => {
      const result = await setWorkingHours(userId, input);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workingHours", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
      toast.success("Working hours updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update working hours");
    },
  });
}

export function useUpdateWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      dayOfWeek,
      update,
    }: {
      userId: string;
      dayOfWeek: number;
      update: WorkingHoursUpdate;
    }) => {
      const result = await updateWorkingHours(userId, dayOfWeek, update);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workingHours", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
      toast.success("Working hours updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update working hours");
    },
  });
}

export function useDeleteWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      dayOfWeek,
    }: {
      userId: string;
      dayOfWeek: number;
    }) => {
      const result = await deleteWorkingHours(userId, dayOfWeek);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workingHours", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
      toast.success("Working hours deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete working hours");
    },
  });
}

export function useInitializeWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const result = await initializeDefaultWorkingHours(userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["workingHours", userId] });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", userId],
      });
      toast.success("Default working hours initialized");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to initialize working hours");
    },
  });
}

// ============================================
// Busy Periods Hooks
// ============================================

export function useBusyPeriods(
  userId: string,
  startDate?: Date,
  endDate?: Date
) {
  return useQuery({
    queryKey: ["busyPeriods", userId, startDate, endDate],
    queryFn: async () => {
      const result = await getBusyPeriods(userId, startDate, endDate);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    enabled: !!userId,
  });
}

export function useAddBusyPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      input,
    }: {
      userId: string;
      input: BusyPeriodInput;
    }) => {
      const result = await addBusyPeriod(userId, input);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["busyPeriods", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
    },
  });
}

export function useUpdateBusyPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      busyPeriodId,
      userId,
      input,
    }: {
      busyPeriodId: string;
      userId: string;
      input: Partial<BusyPeriodInput>;
    }) => {
      const result = await updateBusyPeriod(busyPeriodId, userId, input);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["busyPeriods", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
      toast.success("Busy period updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update busy period");
    },
  });
}

export function useDeleteBusyPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      busyPeriodId,
      userId,
    }: {
      busyPeriodId: string;
      userId: string;
    }) => {
      const result = await deleteBusyPeriod(busyPeriodId, userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["busyPeriods", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["availabilitySettings", variables.userId],
      });
    },
  });
}

// ============================================
// Combined Availability Settings
// ============================================

export function useAvailabilitySettings(userId: string) {
  return useQuery({
    queryKey: ["availabilitySettings", userId],
    queryFn: async () => {
      const result = await getAvailabilitySettings(userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    enabled: !!userId,
  });
}
