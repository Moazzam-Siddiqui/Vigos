import { describe, expect, it } from "vitest";

import { formatCOP, formatDuration, formatTime, groupByDay, localDate, upcomingDays } from "./time";

describe("localDate", () => {
  it("uses the business timezone, not UTC", () => {
    // 18:30 UTC is midnight on the next day in India
    expect(localDate(new Date("2026-10-13T18:30:00Z"))).toBe("2026-10-14");
  });

  it("keeps the previous date immediately before midnight in IST", () => {
    expect(localDate(new Date("2026-10-13T18:29:59Z"))).toBe("2026-10-13");
  });

  it("supports an explicit UTC business timezone", () => {
    expect(localDate(new Date("2026-10-13T18:30:00Z"), "UTC")).toBe("2026-10-13");
    expect(formatTime("2026-10-14T05:00:00Z", "UTC")).toBe("5:00 AM");
  });
});

describe("upcomingDays", () => {
  it("starts today in India and labels the first two days", () => {
    const days = upcomingDays(3, new Date("2026-10-13T18:30:00Z"));
    expect(days.map((d) => d.date)).toEqual(["2026-10-14", "2026-10-15", "2026-10-16"]);
    expect(days[0].label).toBe("Today");
    expect(days[1].label).toBe("Tomorrow");
    expect(days[0].weekday).toBe(3); // Wednesday
    expect(upcomingDays(3, new Date("2026-10-13T18:30:00Z"))[2].label).toMatch(/^Fri/);
  });
});

describe("formatting", () => {
  it("shows times in 12-hour format in IST", () => {
    expect(formatTime("2026-10-14T05:00:00Z")).toMatch(/^10:30\sAM$/);
  });

  it("formats Colombian pesos without decimals", () => {
    expect(formatCOP(25000).replace(/\s/g, " ")).toBe("COP 25,000");
  });

  it("formats durations", () => {
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(90)).toBe("1 h 30 min");
  });
});

describe("groupByDay", () => {
  it("groups by local day, keeping order", () => {
    const items = [
      { id: 1, starts_at: "2026-10-14T13:00:00Z" },
      { id: 2, starts_at: "2026-10-14T18:29:00Z" }, // 23:59 IST
      { id: 3, starts_at: "2026-10-14T18:30:00Z" },
    ];
    expect(groupByDay(items)).toEqual([
      { date: "2026-10-14", items: [items[0], items[1]] },
      { date: "2026-10-15", items: [items[2]] },
    ]);
  });
});
