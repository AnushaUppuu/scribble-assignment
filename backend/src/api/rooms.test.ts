import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Server } from "node:http";
import { createApp } from "../app.js";

let server: Server;
let base: string;

beforeAll(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No server address");
  base = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe("room HTTP API", () => {
  it("creates, joins and fetches a room with case-insensitive codes", async () => {
    const created = await fetch(`${base}/rooms`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerName: "Alice" }) });
    expect(created.status).toBe(201);
    const session = await created.json();
    expect(session.room.participants[0].id).toBe(session.participantId);
    const code = session.room.code.toLowerCase();
    const joined = await fetch(`${base}/rooms/${code}/join`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerName: "Bob" }) });
    expect(joined.status).toBe(200);
    const joinSession = await joined.json();
    expect(joinSession.room.participants.map((p: { name: string }) => p.name)).toEqual(["Alice", "Bob"]);
    const fetched = await fetch(`${base}/rooms/${code}?participantId=${joinSession.participantId}`);
    expect(await fetched.json()).toEqual({ room: joinSession.room });
  });

  it("returns validation and missing-resource errors", async () => {
    const invalid = await fetch(`${base}/rooms`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerName: 3 }) });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toEqual({ message: "Invalid request payload" });
    const missing = await fetch(`${base}/rooms/NOTFOUND`);
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ message: "Unable to load room" });
    const join = await fetch(`${base}/rooms/NOTFOUND/join`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    expect(join.status).toBe(404);
    expect(await join.json()).toEqual({ message: "Unable to join room" });
    const unknown = await fetch(`${base}/missing`);
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toEqual({ message: "Route not found" });
  });

  it("serves health and service metadata", async () => {
    expect(await (await fetch(`${base}/health`)).json()).toEqual({ ok: true });
    expect(await (await fetch(`${base}/`)).json()).toEqual({ ok: true, service: "scribble-api" });
  });
});
