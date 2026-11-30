import { describe, expect, it } from "vitest";
import { candidateStarts, pragueInstant } from "./slots";

const windows = [{ weekday: 1, startMinute: 480, endMinute: 600 }];
describe("slots", () => {
  it("converts Prague wall-clock to UTC across DST", () => {
    expect(pragueInstant(2030, 2, 4, 480).toISOString()).toBe("2030-02-04T07:00:00.000Z");
    expect(pragueInstant(2030, 7, 1, 480).toISOString()).toBe("2030-07-01T06:00:00.000Z");
  });
  it("steps through the working window by service duration", () => {
    expect(candidateStarts(2030, 2, 4, windows, 30, new Date("2030-01-01T00:00:00Z")))
      .toEqual(["07:00", "07:30", "08:00", "08:30"].map(t => `2030-02-04T${t}:00.000Z`));
  });
  it("skips non-working weekdays, overflowing slots and past starts", () => {
    expect(candidateStarts(2030, 2, 5, windows, 30, new Date(0))).toEqual([]);
    expect(candidateStarts(2030, 2, 4, windows, 45, new Date(0))).toHaveLength(2);
    expect(candidateStarts(2030, 2, 4, windows, 30, new Date("2030-02-04T07:45:00Z"))).toEqual(["2030-02-04T08:00:00.000Z", "2030-02-04T08:30:00.000Z"]);
  });
});
