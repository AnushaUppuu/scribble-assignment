import { describe, expect, it } from "vitest";
import { createRoom, getRoom, joinRoom, listWords, saveRoom, toRoomSnapshot } from "./roomStore.js";

describe("roomStore", () => {
  it("createRoom returns a room with a 4-character uppercase code", () => {
    const result = createRoom("Alice");

    expect(result.room.code).toMatch(/^[A-Z0-9]{4}$/);
    expect(result.room.participants).toHaveLength(1);
    expect(result.room.participants[0].name).toBe("Alice");
    expect(result.participantId).toBeDefined();
  });

  it("joins a room without affecting another room", () => {
    const first = createRoom("Alice");
    const second = createRoom("Carol");
    const joined = joinRoom(first.room.code, "Bob");
    expect(joined?.room.participants.map((p) => p.name)).toEqual(["Alice", "Bob"]);
    expect(joined?.participantId).not.toBe(first.participantId);
    expect(getRoom(second.room.code)?.participants.map((p) => p.name)).toEqual(["Carol"]);
  });

  it("uses a default name and isolates stored rooms from returned objects", () => {
    const created = createRoom();
    expect(created.room.participants[0].name).toBe("Player");
    created.room.participants[0].name = "Modified";
    expect(getRoom(created.room.code)?.participants[0].name).toBe("Player");
    const room = getRoom(created.room.code)!;
    room.participants[0].name = "Saved";
    saveRoom(room);
    room.participants[0].name = "Modified again";
    expect(getRoom(room.code)?.participants[0].name).toBe("Saved");
  });

  it("returns independent seed data and snapshots", () => {
    const room = createRoom("Alice").room;
    const snapshot = toRoomSnapshot(room);
    expect(snapshot).toMatchObject({ code: room.code, status: "lobby", roles: ["drawer", "guesser"] });
    expect(snapshot.availableWords).toEqual(["rocket", "pizza", "castle", "guitar", "sunflower"]);
    snapshot.participants[0].name = "Changed";
    snapshot.availableWords.pop();
    expect(room.participants[0].name).toBe("Alice");
    expect(listWords()).toHaveLength(5);
  });

  it("joinRoom returns null for an unknown room code", () => {
    const result = joinRoom("ZZZZ", "Bob");

    expect(result).toBeNull();
  });
});
