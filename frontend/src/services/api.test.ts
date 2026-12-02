import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";

describe("api service", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("createRoom sends POST to /rooms with playerName in body", async () => {
    const mockResponse = {
      ok: true,
      json: () =>
        Promise.resolve({
          participantId: "p1",
          room: { code: "ABCD", status: "lobby", participants: [] },
        }),
    };
    vi.mocked(fetch).mockResolvedValue(mockResponse as unknown as Response);

    await api.createRoom("Alice");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/rooms"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ playerName: "Alice" }),
      })
    );
  });

  it("encodes join codes and sends the player name", async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => ({ participantId: "p2" }) } as Response);
    await api.joinRoom("A B/", "Bob");
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/rooms/A%20B%2F/join"), expect.objectContaining({
      method: "POST", body: JSON.stringify({ playerName: "Bob" })
    }));
  });

  it("propagates server errors and falls back when the error body is invalid", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false, json: async () => ({ message: "Unable to join room" }) } as Response)
      .mockResolvedValueOnce({ ok: false, json: async () => { throw new Error("invalid JSON"); } } as unknown as Response);
    await expect(api.joinRoom("NOPE", "Bob")).rejects.toThrow("Unable to join room");
    await expect(api.fetchRoom("NOPE")).rejects.toThrow("Request failed");
  });

  it("encodes viewer IDs and omits the query for anonymous fetches", async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => ({ room: {} }) } as Response);
    await api.fetchRoom("A/B", "id +");
    expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("/rooms/A%2FB?participantId=id%20%2B"), expect.anything());
    await api.fetchRoom("ABCD");
    expect(fetch).toHaveBeenLastCalledWith(expect.stringMatching(/\/rooms\/ABCD$/), expect.anything());
  });

  it("fetchRoom sends GET to /rooms/:code with participantId query param", async () => {
    const mockResponse = {
      ok: true,
      json: () =>
        Promise.resolve({
          room: { code: "XYZW", status: "lobby", participants: [] },
        }),
    };
    vi.mocked(fetch).mockResolvedValue(mockResponse as unknown as Response);

    await api.fetchRoom("XYZW", "p1");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/rooms/XYZW?participantId=p1"),
      expect.anything()
    );
  });
});
