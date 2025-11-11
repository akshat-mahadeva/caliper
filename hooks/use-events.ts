"use client";

import useSWR from "swr";

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export function useEvents() {
  const { data, error, mutate } = useSWR("/api/events", fetcher);
  return {
    events: data?.items ?? [],
    loading: !data && !error,
    error,
    refresh: mutate,
  };
}
