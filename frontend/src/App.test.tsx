import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

let root: Root;
let container: HTMLDivElement;
const room = { code: "ABCD", status: "lobby", participants: [{ id: "p1", name: "Alice", joinedAt: "now" }], availableWords: [], roles: [] };

function click(text: string) {
  const button = Array.from(container.querySelectorAll("button")).find((item) => item.textContent?.includes(text));
  if (!button) throw new Error(`Missing button: ${text}`);
  button.click();
}

function fill(placeholder: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`input[placeholder="${placeholder}"]`);
  if (!input) throw new Error(`Missing input: ${placeholder}`);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  window.history.replaceState({}, "", "/");
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<App />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("application screens", () => {
  it("shows the project name and current year in the footer across navigation", async () => {
    vi.setSystemTime(new Date(2031, 5, 15));
    act(() => root.render(<App />));
    expect(container.querySelector("footer")?.textContent).toContain("Scribble · 2031");

    const link = Array.from(container.querySelectorAll("a")).find((item) => item.textContent?.includes("Create Room"))!;
    act(() => link.click());
    expect(container.querySelector("footer")?.textContent).toContain("Scribble · 2031");

    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => ({ participantId: "p1", room }) } as Response);
    act(() => fill("Sketch captain", "Alice"));
    await act(async () => { click("Create and Continue"); });
    expect(container.querySelector("footer")?.textContent).toContain("Scribble · 2031");
    act(() => click("Start Game"));
    expect(container.querySelector("footer")?.textContent).toContain("Scribble · 2031");
  });

  it("creates a room, displays a refresh error, and opens the game placeholder", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => ({ participantId: "p1", room }) } as Response)
      .mockResolvedValueOnce({ ok: false, json: async () => ({ message: "Offline" }) } as Response);
    expect(container.textContent).toContain("Create Room");
    const link = Array.from(container.querySelectorAll("a")).find((item) => item.textContent?.includes("Create Room"))!;
    act(() => link.click());
    act(() => fill("Sketch captain", "Alice"));
    await act(async () => { click("Create and Continue"); });
    expect(container.textContent).toContain("Alice");
    expect(container.textContent).toContain("ABCD");
    await act(async () => { click("Refresh Room"); });
    expect(container.textContent).toContain("Offline");
    act(() => click("Start Game"));
    expect(container.textContent).toContain("Waiting for drawer");
    expect(container.textContent).toContain("Alice");
    expect(container.textContent).toContain("Waiting for players");
    expect(container.textContent).toContain("Game activity and guesses will appear here");
    act(() => fill("Type your guess here...", "pizza"));
    await act(async () => { click("Submit Guess"); });
    expect(container.querySelector<HTMLInputElement>('input[placeholder="Type your guess here..."]')?.value).toBe("pizza");
    act(() => click("Exit Game"));
    expect(container.textContent).toContain("Lobby");
  });

  it("redirects a direct lobby visit without a session to the start page", async () => {
    act(() => root.unmount());
    window.history.replaceState({}, "", "/lobby");
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    expect(window.location.pathname).toBe("/");
    expect(container.textContent).toContain("Create Room");
  });

  it("shows join errors and can retry with an uppercase room code", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false, json: async () => ({ message: "Unable to join room" }) } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ participantId: "p1", room }) } as Response);
    const link = Array.from(container.querySelectorAll("a")).find((item) => item.textContent?.includes("Join Room"))!;
    act(() => link.click());
    act(() => { fill("Second pencil", "Alice"); fill("ABCD", "abcd"); });
    await act(async () => { click("Join Lobby"); });
    expect(container.textContent).toContain("Unable to join room");
    await act(async () => { click("Join Lobby"); });
    expect(vi.mocked(fetch).mock.calls[1][0]).toContain("/rooms/ABCD/join");
    expect(container.textContent).toContain("Lobby");
  });
});
