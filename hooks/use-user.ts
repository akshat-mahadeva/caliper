"use client";

import { UserProfile } from "@/types/user.type";
import { useQuery } from "@tanstack/react-query";

export function useUser() {
  const {
    data: user,
    isLoading,
    isError,
    refetch,
  } = useQuery<UserProfile>({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.error) throw new Error("Failed to fetch user");
      return data;
    },
    staleTime: 1000 * 60 * 5, // cache valid for 5 minutes
    retry: 1, // retry once on failure
  });

  return {
    user,
    loading: isLoading,
    error: isError,
    refetch,
  };
}
