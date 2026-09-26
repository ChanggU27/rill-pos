import { describe, it, expect } from "vitest";
import { getDailyCutoffDate } from "@/lib/data";

describe("Daily Cutoff Calculation (8:00 PM / Asia/Manila)", () => {
  it("should return yesterday 8:00 PM Manila (12:00 UTC) when current time is before 8:00 PM Manila", () => {
    // 7:15 PM Manila on Sept 17, 2026 -> 11:15 UTC Sept 17
    const timeBeforeCutoff = new Date("2026-09-17T11:15:00Z");
    const cutoff = getDailyCutoffDate(timeBeforeCutoff, 20);
    // Cutoff should be Sept 16, 2026 12:00 UTC (8:00 PM Manila)
    expect(cutoff.toISOString()).toBe("2026-09-16T12:00:00.000Z");
  });

  it("should return today 8:00 PM Manila (12:00 UTC) when current time is at or after 8:00 PM Manila", () => {
    // 8:05 PM Manila on Sept 17, 2026 -> 12:05 UTC Sept 17
    const timeAfterCutoff = new Date("2026-09-17T12:05:00Z");
    const cutoff = getDailyCutoffDate(timeAfterCutoff, 20);
    // Cutoff should be Sept 17, 2026 12:00 UTC (8:00 PM Manila)
    expect(cutoff.toISOString()).toBe("2026-09-17T12:00:00.000Z");
  });

  it("should handle month boundaries correctly", () => {
    // Oct 1 3:00 AM Manila -> Sept 30 19:00 UTC
    const firstOfOct = new Date("2026-09-30T19:00:00Z");
    const cutoff = getDailyCutoffDate(firstOfOct, 20);
    // Cutoff should be Sept 30 12:00 UTC (Sept 30 8:00 PM Manila)
    expect(cutoff.toISOString()).toBe("2026-09-30T12:00:00.000Z");
  });
});
