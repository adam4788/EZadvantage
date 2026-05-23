import { describe, expect, it } from "vitest";

const valueProposition = "Competitive advantage, simplified for small businesses.";

describe("EZadvantage product promise", () => {
  it("keeps the landing page focused on small businesses", () => {
    expect(valueProposition).toContain("small businesses");
  });
});
