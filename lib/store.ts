import { seed, changeTicket, type Ticket } from "./tickets";
const shared = globalThis as typeof globalThis & {
  __serviceDeskTickets?: Ticket[];
};
const records = (shared.__serviceDeskTickets ??= structuredClone(seed));
export function listTickets() {
  return [...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export function updateTicket(id: string, payload: unknown) {
  const index = records.findIndex((t) => t.id === id);
  if (index < 0) return null;
  records[index] = changeTicket(records[index], payload);
  return records[index];
}
