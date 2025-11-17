"use client";

export type AnalyticsPoint = {
  date: string;
  signups: number;
  visitors?: number;
};

export const generateSeries = (days: number) => {
  const arr: AnalyticsPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    arr.push({
      date: d.toISOString().slice(0, 10),
      signups: Math.max(0, Math.floor(5 + Math.random() * 30)),
      visitors: Math.floor(50 + Math.random() * 200),
    });
  }
  return arr;
};

export const analytics7 = generateSeries(7);
export const analytics30 = generateSeries(30);
export const analytics180 = generateSeries(180);
export const analytics365 = generateSeries(365);

export type VideoPlaceholder = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl?: string;
};

export const videoPlaceholder: VideoPlaceholder = {
  id: "v_01",
  title: "Getting started with Caliper",
  description:
    "Quick walkthrough on how to create campaigns, view analytics, and manage signups.",
  tags: ["onboarding", "walkthrough", "analytics"],
  thumbnailUrl: "/logos/video-thumb-1.jpg",
};

export default {} as const;
