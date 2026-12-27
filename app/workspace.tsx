"use client";
import { useMemo, useState } from "react";
import {
  filterTickets,
  statuses,
  transitions,
  type Status,
  type Ticket,
} from "../lib/tickets";
export default function Workspace({ initial }: { initial: Ticket[] }) {
  const [tickets, setTickets] = useState(initial);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(initial[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [next, setNext] = useState<Status | "">("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const results = useMemo(
    () => filterTickets(tickets, query, filter),
    [tickets, query, filter],
  );
  const ticket = tickets.find((t) => t.id === selected);
  const select = (id: string) => {
    setSelected(id);
    setNote("");
    setNext("");
    setMessage("");
  };
  async function save() {
    if (!ticket || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/tickets/" + ticket.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next || ticket.status, note }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to update ticket.");
      setTickets((old) =>
        old
          .map((t) => (t.id === data.ticket.id ? data.ticket : t))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
      setNote("");
      setNext("");
      setMessage("Changes saved.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to update ticket.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">S</span>
          <div>
            Service Desk<small>OPERATIONS WORKSPACE</small>
          </div>
        </div>
        <div className="navtitle">WORKSPACE</div>
        <div className="navactive">
          ▤ &nbsp; Tickets <span>{tickets.length}</span>
        </div>
        <div className="demo">
          <strong>Demo workspace</strong>
          <p>
            Synthetic records only.
            <br />
            Changes reset with the server.
          </p>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <p className="eyebrow">CUSTOMER OPERATIONS</p>
            <h1>Ticket queue</h1>
            <p className="sub">
              Review requests, resolve issues and keep work moving.
            </p>
          </div>
          <div className="live">
            <span /> DEMO ENVIRONMENT
          </div>
        </header>
        <section className="stats" aria-label="Queue summary">
          {statuses.map((status) => (
            <button
              key={status}
              className={"stat " + (filter === status ? "active" : "")}
              onClick={() => setFilter(filter === status ? "All" : status)}
              aria-pressed={filter === status}
            >
              <span>{status}</span>
              <strong>
                {tickets.filter((t) => t.status === status).length}
              </strong>
              <small>tickets</small>
            </button>
          ))}
        </section>
        <div className="grid">
          <section className="panel queue">
            <div className="panelhead">
              <div>
                <h2>All requests</h2>
                <p>
                  {results.length} of {tickets.length} tickets
                </p>
              </div>
            </div>
            <div className="search">
              <label htmlFor="query">
                <span className="sr">Search tickets</span>
                <input
                  id="query"
                  placeholder="Search title, ID or requester…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label>
                <span className="sr">Filter by status</span>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All</option>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            {results.length ? (
              <div className="rows">
                {results.map((t) => (
                  <button
                    key={t.id}
                    className={"ticket " + (selected === t.id ? "chosen" : "")}
                    aria-pressed={selected === t.id}
                    onClick={() => select(t.id)}
                  >
                    <div className="rowtop">
                      <span>
                        {t.id} · {t.category}
                      </span>
                      <span className={"priority " + t.priority.toLowerCase()}>
                        <i />
                        {t.priority}
                      </span>
                    </div>
                    <strong>{t.title}</strong>
                    <div className="rowbottom">
                      <span>{t.requester}</span>
                      <span
                        className={
                          "badge " + t.status.toLowerCase().replace(" ", "-")
                        }
                      >
                        {t.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>No matching tickets</h3>
                <p>Try a different search or status.</p>
                <button
                  className="secondary"
                  onClick={() => {
                    setFilter("All");
                    setQuery("");
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </section>
          <section className="panel detail" aria-label="Ticket details">
            {ticket ? (
              <>
                <div className="panelhead">
                  <div>
                    <p className="eyebrow">
                      {ticket.id} · {ticket.category}
                    </p>
                    <h2>{ticket.title}</h2>
                  </div>
                  <span
                    className={
                      "badge " + ticket.status.toLowerCase().replace(" ", "-")
                    }
                  >
                    {ticket.status}
                  </span>
                </div>
                <div className="content">
                  <div className="metadata">
                    <div>
                      <small>REQUESTER</small>
                      <strong>{ticket.requester}</strong>
                    </div>
                    <div>
                      <small>PRIORITY</small>
                      <strong>{ticket.priority}</strong>
                    </div>
                  </div>
                  <h3>Description</h3>
                  <p>{ticket.description}</p>
                  <hr />
                  <h3>Update ticket</h3>
                  <label className="field">
                    Status
                    <select
                      aria-label="Status"
                      value={next || ticket.status}
                      onChange={(e) => setNext(e.target.value as Status)}
                      disabled={busy}
                    >
                      {[ticket.status, ...transitions[ticket.status]].map(
                        (s) => (
                          <option key={s}>{s}</option>
                        ),
                      )}
                    </select>
                  </label>
                  <label className="field">
                    Internal note
                    <textarea
                      aria-label="Internal note"
                      maxLength={500}
                      placeholder="Summarize your findings…"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      disabled={busy}
                    />
                    <small>{note.length}/500</small>
                  </label>
                  <button
                    className="primary"
                    onClick={save}
                    disabled={
                      busy ||
                      (!note.trim() && (!next || next === ticket.status))
                    }
                  >
                    {busy ? "Saving…" : "Save changes"}
                  </button>
                  <p role="status" aria-live="polite" className="feedback">
                    {message}
                  </p>
                  <hr />
                  <h3>Activity</h3>
                  {ticket.notes.length ? (
                    <ol>
                      {ticket.notes
                        .slice()
                        .reverse()
                        .map((n, i) => (
                          <li key={n.at + i}>
                            <p>{n.text}</p>
                            <small>
                              {new Date(n.at)
                                .toISOString()
                                .slice(0, 16)
                                .replace("T", " ")}{" "}
                              UTC
                            </small>
                          </li>
                        ))}
                    </ol>
                  ) : (
                    <p className="muted">
                      No updates yet. Changes will appear here.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="empty">Select a ticket to review it.</div>
            )}
          </section>
        </div>
        <footer>
          Portfolio demo · Next.js App Router · Synthetic data · No external
          services
        </footer>
      </main>
    </div>
  );
}
