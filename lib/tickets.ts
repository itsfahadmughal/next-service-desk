export const statuses = ["Open", "In progress", "Waiting", "Resolved"] as const;
export const priorities = ["Low", "Normal", "High", "Urgent"] as const;
export type Status = (typeof statuses)[number];
export type Priority = (typeof priorities)[number];
export type Ticket = {
  id: string;
  title: string;
  requester: string;
  category: string;
  status: Status;
  priority: Priority;
  description: string;
  updatedAt: string;
  notes: { text: string; at: string }[];
};
export const seed: Ticket[] = [
  [
    "SD-1042",
    "Export returns an empty CSV",
    "Mina Patel",
    "Reporting",
    "Open",
    "High",
    "The monthly report includes 24 entries in the preview but downloads a blank spreadsheet.",
    "2026-07-14T10:15:00Z",
  ],
  [
    "SD-1041",
    "Cannot reset account password",
    "Jonas Weber",
    "Accounts",
    "In progress",
    "Urgent",
    "The password reset email has not arrived after two requests.",
    "2026-07-14T09:30:00Z",
  ],
  [
    "SD-1040",
    "Add team member to workspace",
    "Sofia Costa",
    "Access",
    "Waiting",
    "Normal",
    "A new team member needs read-only access. Awaiting confirmation from the workspace admin.",
    "2026-07-13T16:45:00Z",
  ],
  [
    "SD-1039",
    "Mobile navigation overlaps content",
    "Lena Schmidt",
    "Interface",
    "Open",
    "Normal",
    "On a narrow screen, the navigation covers the table header.",
    "2026-07-13T14:00:00Z",
  ],
  [
    "SD-1038",
    "Unexpected timezone in history",
    "Arjun Rao",
    "Reporting",
    "Resolved",
    "Low",
    "Entries appear one hour ahead of the selected timezone.",
    "2026-07-12T11:00:00Z",
  ],
  [
    "SD-1037",
    "Notification preference not saved",
    "Elin Berg",
    "Accounts",
    "In progress",
    "High",
    "Disabling weekly email summaries does not survive a refresh.",
    "2026-07-12T08:13:00Z",
  ],
  [
    "SD-1036",
    "Update invoice address",
    "Noah Keller",
    "Billing",
    "Open",
    "Low",
    "Please update the synthetic billing account address.",
    "2026-07-11T15:00:00Z",
  ],
  [
    "SD-1035",
    "Upload stalls at 90 percent",
    "Camille Roy",
    "Files",
    "Waiting",
    "High",
    "Large files remain in the upload progress state. Requesting a sample.",
    "2026-07-11T09:20:00Z",
  ],
].map(
  ([
    id,
    title,
    requester,
    category,
    status,
    priority,
    description,
    updatedAt,
  ]) => ({
    id,
    title,
    requester,
    category,
    status: status as Status,
    priority: priority as Priority,
    description,
    updatedAt,
    notes: [],
  }),
);
export const transitions: Record<Status, Status[]> = {
  Open: ["In progress", "Waiting", "Resolved"],
  "In progress": ["Open", "Waiting", "Resolved"],
  Waiting: ["Open", "In progress", "Resolved"],
  Resolved: ["Open"],
};
export class ValidationError extends Error {}
export function filterTickets(
  tickets: Ticket[],
  query: string,
  filter: string,
) {
  const q = query.trim().toLowerCase();
  return tickets.filter(
    (t) =>
      (filter === "All" || t.status === filter) &&
      (!q ||
        [t.id, t.title, t.requester, t.category].some((v) =>
          v.toLowerCase().includes(q),
        )),
  );
}
export function changeTicket(
  ticket: Ticket,
  payload: unknown,
  now = new Date().toISOString(),
): Ticket {
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    throw new ValidationError("Request must be an object.");
  const record = payload as Record<string, unknown>;
  if (Object.keys(record).some((k) => !["status", "note"].includes(k)))
    throw new ValidationError("Unknown request field.");
  if (
    record.status !== undefined &&
    !statuses.includes(record.status as Status)
  )
    throw new ValidationError("Invalid status.");
  if (
    record.note !== undefined &&
    (typeof record.note !== "string" || record.note.trim().length > 500)
  )
    throw new ValidationError("A note must contain at most 500 characters.");
  const status = (record.status ?? ticket.status) as Status;
  const note = typeof record.note === "string" ? record.note.trim() : "";
  if (status !== ticket.status && !transitions[ticket.status].includes(status))
    throw new ValidationError("This status transition is not allowed.");
  if (!note && status === ticket.status)
    throw new ValidationError("Make a status change or add a note.");
  const log = [...ticket.notes];
  if (status !== ticket.status)
    log.push({ text: `Status changed: ${ticket.status} → ${status}`, at: now });
  if (note) log.push({ text: note, at: now });
  return { ...ticket, status, updatedAt: now, notes: log };
}
