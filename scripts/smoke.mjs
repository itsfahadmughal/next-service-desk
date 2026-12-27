import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
const base = "http://127.0.0.1:3420";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3420",
  ],
  { stdio: "inherit" },
);
try {
  let page;
  for (let n = 0; n < 40; n++) {
    try {
      page = await fetch(base);
      if (page.ok) break;
    } catch {}
    await delay(250);
  }
  assert.ok(page?.ok, "Production server is ready");
  assert.match(await page.text(), /Ticket queue/);
  let response = await fetch(base + "/api/tickets");
  assert.equal((await response.json()).tickets.length, 8);
  const patch = (body) =>
    fetch(base + "/api/tickets/SD-1042", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  response = await patch({ status: "In progress", note: "Smoke test" });
  assert.equal(response.status, 200);
  const { ticket } = await response.json();
  assert.equal(ticket.status, "In progress");
  assert.equal(ticket.notes.length, 2);
  response = await patch({ status: "bogus" });
  assert.equal(response.status, 422);
  const updated = (
    await (await fetch(base + "/api/tickets")).json()
  ).tickets.find((t) => t.id === "SD-1042");
  assert.equal(updated.status, "In progress");
  assert.equal(updated.notes.length, 2);
  console.log(
    "Server-rendered page, GET list, validated PATCH, invalid status rejection, and persisted GET verified.",
  );
} finally {
  server.kill("SIGTERM");
}
