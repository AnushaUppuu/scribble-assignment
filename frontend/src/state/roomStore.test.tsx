import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, type RoomSnapshot } from "../services/api";
import { RoomStoreProvider, useRoomState, useRoomStore } from "./roomStore";

const room: RoomSnapshot = { code: "ABCD", status: "lobby", participants: [], availableWords: [], roles: [] };
let store: ReturnType<typeof useRoomStore>;
let state: ReturnType<typeof useRoomState>;
let root: Root;
let container: HTMLDivElement;

function Observer() {
  store = useRoomStore();
  state = useRoomState();
  return <span>{state.room?.code ?? "empty"}</span>;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<RoomStoreProvider><Observer /></RoomStoreProvider>));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe("room state", () => {
  it("creates a session and refreshes its snapshot", async () => {
    vi.spyOn(api, "createRoom").mockResolvedValue({ participantId: "p1", room });
    vi.spyOn(api, "fetchRoom").mockResolvedValue({ room: { ...room, participants: [{ id: "p1", name: "Alice", joinedAt: "now" }] } });
    await act(async () => { await store.createRoom("Alice"); });
    expect(state).toMatchObject({ participantId: "p1", room, isLoading: false, error: null });
    await act(async () => { await store.fetchRoom(); });
    expect(api.fetchRoom).toHaveBeenCalledWith("ABCD", "p1");
    expect(state.room?.participants[0].name).toBe("Alice");
  });

  it("tracks loading and errors and clears the error on retry", async () => {
    let rejectRequest!: (error: Error) => void;
    vi.spyOn(api, "joinRoom").mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectRequest = reject; }))
      .mockResolvedValueOnce({ participantId: "p2", room });
    let pending!: Promise<unknown>;
    act(() => { pending = store.joinRoom("ABCD", "Bob"); });
    expect(state.isLoading).toBe(true);
    await act(async () => { rejectRequest(new Error("No room")); await expect(pending).rejects.toThrow("No room"); });
    expect(state).toMatchObject({ isLoading: false, error: "No room", room: null });
    await act(async () => { await store.joinRoom("ABCD", "Bob"); });
    expect(state).toMatchObject({ isLoading: false, error: null, participantId: "p2", room });
  });

  it("does not fetch when there is no room", async () => {
    const fetchRoom = vi.spyOn(api, "fetchRoom");
    expect(await store.fetchRoom()).toBeNull();
    expect(fetchRoom).not.toHaveBeenCalled();
  });
});
