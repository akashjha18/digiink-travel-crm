import { describe, expect, it } from "vitest";
import { WORKFLOW_TRIGGER_CATALOG } from "./automation.service";

describe("WORKFLOW_TRIGGER_CATALOG", () => {
  it("contains unique trigger types with required metadata", () => {
    const types = WORKFLOW_TRIGGER_CATALOG.map((item) => item.type);
    expect(types.length).toBeGreaterThan(0);
    expect(new Set(types).size).toBe(types.length);

    for (const trigger of WORKFLOW_TRIGGER_CATALOG) {
      expect(trigger.category.trim().length).toBeGreaterThan(0);
      expect(trigger.label.trim().length).toBeGreaterThan(0);
      expect(trigger.description.trim().length).toBeGreaterThan(0);
      expect(typeof trigger.isRealTime).toBe("boolean");
    }
  });
});
