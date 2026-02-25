import { describe, expect, it } from "bun:test";
import { add } from "../utils/sum";

describe("add()", () => {
	it("should add two positive numbers", () => {
		expect(add(2, 3)).toBe(5);
	});

	it("should handle negative numbers", () => {
		expect(add(-2, -3)).toBe(-5);
	});

	it("should throw error for invalid input", () => {
		expect(() => add(2 as any, "3" as any)).toThrow();
	});
});
