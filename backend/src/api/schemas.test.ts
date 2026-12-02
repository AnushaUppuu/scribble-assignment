import { describe, expect, it } from "vitest";
import { createRoomSchema, joinRoomSchema, roomCodeParamsSchema, roomViewerQuerySchema } from "./schemas.js";

describe("schemas", () => {
  it("createRoomSchema accepts a valid body with playerName", () => {
    const result = createRoomSchema.parse({ playerName: "Alice" });

    expect(result.playerName).toBe("Alice");
  });

  it("accepts optional names and rejects non-string names", () => {
    for (const schema of [createRoomSchema, joinRoomSchema]) {
      expect(schema.parse({})).toEqual({});
      expect(schema.safeParse({ playerName: 42 }).success).toBe(false);
    }
  });

  it("validates the optional viewer ID", () => {
    expect(roomViewerQuerySchema.parse({ participantId: "p1" })).toEqual({ participantId: "p1" });
    expect(roomViewerQuerySchema.safeParse({ participantId: ["p1"] }).success).toBe(false);
  });

  it("roomCodeParamsSchema rejects missing code", () => {
    expect(() => roomCodeParamsSchema.parse({})).toThrow();
  });
});
