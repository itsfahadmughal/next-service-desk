import { test } from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  filterTickets,
  changeTicket,
  ValidationError,
} from "../lib/tickets.ts";
test("search finds matching IDs and requester", () => {
  assert.equal(filterTickets(seed, "sd-1042", "All").length, 1);
  assert.equal(filterTickets(seed, "mina", "Open")[0]?.id, "SD-1042");
  assert.equal(filterTickets(seed, "no match", "All").length, 0);
});
test("allows status update and audits note without mutating input", () => {
  const t = seed[0];
  const next = changeTicket(
    t,
    { status: "In progress", note: " Investigating CSV " },
    "2026-07-14T12:00:00Z",
  );
  assert.equal(next.status, "In progress");
  assert.equal(next.notes.length, 2);
  assert.equal(next.notes[1].text, "Investigating CSV");
  assert.equal(t.status, "Open");
  assert.equal(t.notes.length, 0);
});
test("rejects invalid input and status transitions", () => {
  for (const payload of [
    { status: "invalid" },
    { note: 5 },
    { note: "x".repeat(501) },
    { extra: true },
    null,
    {},
  ])
    assert.throws(() => changeTicket(seed[0], payload), ValidationError);
  assert.throws(
    () =>
      changeTicket(seed.find((x) => x.status === "Resolved")!, {
        status: "Waiting",
      }),
    ValidationError,
  );
});
test("can reopen a resolved ticket", () => {
  const t = seed.find((x) => x.status === "Resolved")!;
  assert.equal(changeTicket(t, { status: "Open" }).status, "Open");
});
