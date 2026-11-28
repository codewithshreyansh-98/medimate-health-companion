import { describe, it, expect } from "vitest";
import { parsePrescriptionText } from "@/lib/prescription-parser";

describe("parsePrescriptionText", () => {
  it("extracts fields that are present", () => {
    const [m] = parsePrescriptionText("Amoxicillin 500 mg three times daily for 5 days");
    expect(m?.name.value).toBe("Amoxicillin");
    expect(m?.strength.value).toBe("500 mg");
    expect(m?.frequency.value.toLowerCase()).toBe("three times daily");
    expect(m?.duration.value).toBe("5 days");
  });
  it("never invents missing values and flags them as uncertain", () => {
    const [m] = parsePrescriptionText("Cetirizine at night");
    expect(m?.strength.value).toBe("");
    expect(m?.strength.confident).toBe(false);
    expect(m?.duration.confident).toBe(false);
  });
});
