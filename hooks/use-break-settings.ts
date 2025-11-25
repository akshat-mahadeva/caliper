import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBreakSettings,
  updateBreakSettings,
} from "@/actions/availability.actions";
import { useUser } from "./use-user";
import type { BreakSettings } from "@/types/availability.type";

export function useBreakSettings() {
  const { user } = useUser();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["breakSettings", user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");
      const result = await getBreakSettings(user.id);
      if (!result.success) throw new Error(result.error);
      return result.data as BreakSettings;
    },
    enabled: !!user?.id,
  });

  const mutation = useMutation({
    mutationFn: async (input: BreakSettings) => {
      if (!user?.id) throw new Error("User not authenticated");
      const result = await updateBreakSettings(user.id, input);
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["breakSettings", user?.id] });
    },
  });

  return {
    data,
    isLoading,
    error,
    updateBreakSettings: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
