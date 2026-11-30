import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { errorMessage } from "./errors";

describe("errorMessage", () => {
  it("maps known codes to Czech and falls back safely", () => {
    expect(errorMessage(new ApiError(409, "RESERVATION_CONFLICT"))).toMatch(/obsazený/);
    expect(errorMessage(new ApiError(418, "SOMETHING_NEW"))).toMatch(/pokazilo/);
    expect(errorMessage(new TypeError("fetch failed"))).toMatch(/Server/);
  });
});
