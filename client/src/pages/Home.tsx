/**
 * FridgePolice visual system: The Evidence Board pairs editorial hierarchy with
 * accountable operational UI. The layout is an asymmetric kitchen-ledger workspace.
 */
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardCheck,
  Clock3,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Utensils,
  X,
} from "lucide-react";
import { useState } from "react";

type ItemTone = "teal" | "amber" | "red" | "navy";
type RequestState = "pending" | "approved" | "consumed" | "expired" | "cancelled";

type FoodItem = {
  id: string;
  name: string;
  owner: string;
  onShelf: number;
  expiry: string;
  tone: ItemTone;
  note: string;
};

type PortionRequest = {
  id: string;
  itemId: string;
  requester: string;
  amount: number;
  state: RequestState;
  createdAt: string;
};

type AuditEvent = {
  id: string;
  time: string;
  scenario: string;
  message: string;
  tone: "good" | "warn" | "critical" | "neutral";
};

const initialItems: FoodItem[] = [
  {
    id: "PIZ-041",
    name: "Friday pizza",
    owner: "Alex",
    onShelf: 25,
    expiry: "Eat tonight",
    tone: "amber",
    note: "Last slice on record",
  },
  {
    id: "PAS-189",
    name: "Leftover pasta",
    owner: "Alex",
    onShelf: 100,
    expiry: "Use by 22 Aug",
    tone: "teal",
    note: "Ready to share",
  },
  {
    id: "KCH-102",
    name: "Heinz ketchup",
    owner: "Jordan",
    onShelf: 100,
    expiry: "Best before Mar 2027",
    tone: "navy",
    note: "Bottle A · door shelf",
  },
  {
    id: "KCH-103",
    name: "Heinz ketchup",
    owner: "Casey",
    onShelf: 100,
    expiry: "Best before Mar 2027",
    tone: "navy",
    note: "Bottle B · door shelf",
  },
  {
    id: "OJU-077",
    name: "Orange juice",
    owner: "Casey",
    onShelf: 100,
    expiry: "Use by 20 Aug",
    tone: "teal",
    note: "Full carton recorded",
  },
];

const initialEvents: AuditEvent[] = [
  {
    id: "event-1",
    time: "Now",
    scenario: "Workspace ready",
    message: "Five physical items are accounted for. No portion is currently reserved.",
    tone: "neutral",
  },
];

function activeReservationTotal(requests: PortionRequest[], itemId: string) {
  return requests
    .filter((request) => request.itemId === itemId && (request.state === "pending" || request.state === "approved"))
    .reduce((total, request) => total + request.amount, 0);
}

function timeNow() {
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function toneClass(tone: ItemTone) {
  return {
    teal: "item-tone-teal",
    amber: "item-tone-amber",
    red: "item-tone-red",
    navy: "item-tone-navy",
  }[tone];
}

function requestLabel(state: RequestState) {
  return {
    pending: "Held for approval",
    approved: "Approved · awaiting use",
    consumed: "Consumed",
    expired: "Expired · no charge",
    cancelled: "Cancelled",
  }[state];
}

function requestTone(state: RequestState) {
  if (state === "approved" || state === "consumed") return "state-confirmed";
  if (state === "expired" || state === "cancelled") return "state-muted";
  return "state-held";
}

export default function Home() {
  const [items, setItems] = useState<FoodItem[]>(initialItems);
  const [requests, setRequests] = useState<PortionRequest[]>([]);
  const [events, setEvents] = useState<AuditEvent[]>(initialEvents);
  const [lastOutcome, setLastOutcome] = useState("The record is waiting for the next real-world decision.");

  const pizza = items.find((item) => item.id === "PIZ-041")!;
  const pizzaHeld = activeReservationTotal(requests, pizza.id);
  const pizzaFree = pizza.onShelf - pizzaHeld;
  const pastaRequest = requests.find(
    (request) => request.itemId === "PAS-189" && (request.state === "pending" || request.state === "approved"),
  );
  const activeRequests = requests.filter((request) => request.state === "pending" || request.state === "approved");

  const recordsOnShelf = items.filter((item) => item.onShelf > 0).length;
  const reconciledRecords = items.filter((item) => item.onShelf === 0).length;

  function addEvent(event: Omit<AuditEvent, "id" | "time">) {
    setEvents((current) => [{ ...event, id: crypto.randomUUID(), time: timeNow() }, ...current].slice(0, 8));
  }

  function runCollisionTest() {
    const currentPizza = items.find((item) => item.id === "PIZ-041");
    if (!currentPizza) return;

    const currentlyHeld = activeReservationTotal(requests, "PIZ-041");
    const freeAtStart = currentPizza.onShelf - currentlyHeld;
    const jordanCanReserve = freeAtStart >= 25;
    const remainingAfterJordan = freeAtStart - (jordanCanReserve ? 25 : 0);
    const caseyCanReserve = remainingAfterJordan >= 25;

    if (jordanCanReserve) {
      setRequests((current) => [
        ...current,
        { id: crypto.randomUUID(), itemId: "PIZ-041", requester: "Jordan", amount: 25, state: "pending", createdAt: timeNow() },
      ]);
    }

    const message = jordanCanReserve
      ? "Jordan’s 25% claim was held first. Casey’s identical claim was rejected because the free balance was recalculated after the hold."
      : "Both new claims were rejected: the last slice is already held or no longer on the shelf.";
    setLastOutcome(message);
    addEvent({
      scenario: "01 · Collision prevented",
      message,
      tone: jordanCanReserve ? "good" : "warn",
    });
  }

  function approveRequest(id: string) {
    const request = requests.find((entry) => entry.id === id);
    if (!request || request.state !== "pending") return;
    setRequests((current) => current.map((entry) => (entry.id === id ? { ...entry, state: "approved" } : entry)));
    setLastOutcome(`${request.requester}'s ${request.amount}% portion is approved. The held amount remains unavailable to everyone else.`);
    addEvent({
      scenario: "Approval recorded",
      message: `${request.requester} has an approved ${request.amount}% portion. The reservation stays locked until it is consumed, expired, or cancelled.`,
      tone: "good",
    });
  }

  function consumeRequest(id: string) {
    const request = requests.find((entry) => entry.id === id);
    if (!request || request.state !== "approved") return;
    setItems((current) => current.map((item) => (item.id === request.itemId ? { ...item, onShelf: Math.max(0, item.onShelf - request.amount) } : item)));
    setRequests((current) => current.map((entry) => (entry.id === id ? { ...entry, state: "consumed" } : entry)));
    setLastOutcome(`${request.requester}'s consumption is recorded; the on-shelf amount and future claims now use the reduced balance.`);
    addEvent({ scenario: "Consumption verified", message: `${request.requester} consumed ${request.amount}% of the reserved item.`, tone: "good" });
  }

  function createPastaApproval() {
    if (pastaRequest) {
      setLastOutcome("Pasta already has an active approval. Spoil it or reset the workspace before creating another one.");
      return;
    }
    const pasta = items.find((item) => item.id === "PAS-189");
    if (!pasta || pasta.onShelf < 50) {
      setLastOutcome("No pasta remains to approve.");
      return;
    }
    setRequests((current) => [
      ...current,
      { id: crypto.randomUUID(), itemId: "PAS-189", requester: "Jordan", amount: 50, state: "approved", createdAt: timeNow() },
    ]);
    setLastOutcome("Jordan now has a 50% approved pasta portion. It remains an active commitment only while the food is viable.");
    addEvent({ scenario: "02 · Approval created", message: "Jordan received a 50% pasta approval, pending actual consumption.", tone: "warn" });
  }

  function spoilPasta() {
    if (!pastaRequest) {
      setLastOutcome("Create the approved pasta portion first so the stale-state safeguard has a reservation to resolve.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === "PAS-189" ? { ...item, onShelf: 0, tone: "red", note: "Discarded after spoilage" } : item)));
    setRequests((current) =>
      current.map((request) =>
        request.itemId === "PAS-189" && (request.state === "pending" || request.state === "approved")
          ? { ...request, state: "expired" }
          : request,
      ),
    );
    setLastOutcome("The pasta was discarded. Its unclaimed approval is expired, so it cannot linger as a claim or affect cost splitting.");
    addEvent({ scenario: "02 · Stale approval expired", message: "Pasta was spoiled and discarded; the active 50% approval was expired with no consumption charge.", tone: "critical" });
  }

  function useIdentifiedKetchup() {
    const ketchup = items.find((item) => item.id === "KCH-103");
    if (!ketchup || ketchup.onShelf < 20) {
      setLastOutcome("KCH-103 does not have 20% remaining to record.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === "KCH-103" ? { ...item, onShelf: item.onShelf - 20, note: "Bottle B · 20% used" } : item)));
    setLastOutcome("Only KCH-103 changed. KCH-102 remains untouched even though both bottles have the same name.");
    addEvent({ scenario: "03 · Identity preserved", message: "20% usage was recorded against KCH-103 (Casey’s physical bottle), not the similarly named KCH-102.", tone: "good" });
  }

  function reconcileOrangeJuice() {
    const juice = items.find((item) => item.id === "OJU-077");
    if (!juice || juice.onShelf === 0) {
      setLastOutcome("Orange juice is already reconciled as absent.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === "OJU-077" ? { ...item, onShelf: 0, tone: "red", note: "Missing from physical fridge" } : item)));
    setLastOutcome("The digital record now matches the physical fridge: orange juice is gone. No future approval can rely on a fictional carton.");
    addEvent({ scenario: "04 · Reality reconciled", message: "Orange juice was reported missing and marked unavailable without inventing a consumer or a charge.", tone: "critical" });
  }

  function resetWorkspace() {
    setItems(initialItems);
    setRequests([]);
    setEvents(initialEvents);
    setLastOutcome("The original mock inventory has been restored. Each scenario can be demonstrated again.");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <img src="/manus-storage/fridgepolice-logo_37d52951.png" alt="FridgePolice verification mark" className="brand-mark" />
          <div>
            <p className="eyebrow">Shared fridge record</p>
            <p className="brand-name">Fridge<span>Police</span></p>
          </div>
          <span className="brand-record">FILE FP-08</span>
        </div>
        <div className="topbar-meta">
          <span className="record-dot"><span />LIVE PROTOTYPE</span>
          <span className="date-stamp">19 AUG 2026 · HOUSE 04</span>
          <button className="text-button" type="button" onClick={resetWorkspace}><RotateCcw size={15} /> Reset workspace</button>
        </div>
      </header>

      <main className="workspace">
        <section className="intro-panel">
          <div className="intro-copy">
            <p className="section-kicker">CASE FILE FP-08 · BASELINE INVENTORY</p>
            <h1>Keep the inventory <em>honest.</em></h1>
            <p className="intro-body">A working prototype for the moments when roommates make the happy path impossible: competing claims, forgotten approvals, identical bottles, and food that disappears off the record.</p>
            <div className="hero-record-stamp"><span>01 / INITIAL VERIFICATION</span><strong>5 tagged items checked against the physical fridge</strong></div>
          </div>
          <div className="intro-image" role="img" aria-label="Organized shared refrigerator with item identity tags">
            <img src="/manus-storage/fridgepolice-hero-kitchen_dfc07ea6.png" alt="A shared refrigerator with distinctly tracked food items" />
            <div className="image-note note-one"><span>PIZ-041</span><i /> ONE LAST SLICE</div>
            <div className="image-note note-two"><span>KCH-102 / 103</span><i /> TWO TAGGED BOTTLES</div>
            <div className="image-caption"><ShieldCheck size={17} /> Inventory truth is a shared responsibility.</div>
          </div>
        </section>

        <section className="metrics-strip" aria-label="Current inventory summary">
          <div><span>TAGGED ITEMS</span><strong>{items.length}</strong><small>{recordsOnShelf} present in the physical record</small></div>
          <div><span>LIVE CLAIMS</span><strong>{activeRequests.length}</strong><small>{activeRequests.length ? "A portion is held for review" : "No portion is reserved"}</small></div>
          <div><span>RECONCILIATIONS</span><strong>{reconciledRecords}</strong><small>{reconciledRecords ? "Item record corrected" : "No known reality gaps"}</small></div>
          <div className="audit-metric"><ClipboardCheck size={20} /><span>LAST VERIFIED<br /><strong>{events[0]?.time ?? "Now"}</strong> · HOUSE 04</span></div>
        </section>

        <div className="board-layout">
          <section className="inventory-section">
            <div className="section-heading">
              <div><p className="section-kicker">PRIMARY RECORD</p><h2>Inventory on the shelf</h2></div>
              <span className="count-badge">{items.length} INDIVIDUAL ITEMS</span>
            </div>
            <div className="inventory-list">
              {items.map((item) => {
                const reserved = activeReservationTotal(requests, item.id);
                const free = Math.max(0, item.onShelf - reserved);
                return (
                  <article className={`inventory-card ${item.onShelf === 0 ? "is-empty" : ""}`} key={item.id}>
                    <div className={`item-identity ${toneClass(item.tone)}`}><PackageCheck size={19} /></div>
                    <div className="item-main">
                      <div className="item-title"><h3>{item.name}</h3><span className="id-tag">{item.id}</span></div>
                      <p>{item.note} <span className="owner-tag">OWNER: {item.owner}</span></p>
                      <div className="availability-bar" aria-label={`${item.onShelf}% recorded on shelf`}><span className={toneClass(item.tone)} style={{ width: `${item.onShelf}%` }} /></div>
                    </div>
                    <div className="item-figures"><strong>{item.onShelf}%</strong><span>on shelf</span><small>{reserved ? `${free}% free · ${reserved}% held` : `${item.expiry}`}</small></div>
                  </article>
                );
              })}
            </div>

            <div className="request-ledger">
              <div className="ledger-heading"><div><p className="section-kicker">LIVE ALLOCATION LEDGER</p><h2>Requests & approvals</h2></div><Clock3 size={20} /></div>
              {requests.length === 0 ? (
                <p className="ledger-empty">No portions are claimed. Trigger a scenario to create a traceable request.</p>
              ) : (
                <div className="request-list">
                  {[...requests].reverse().map((request) => {
                    const item = items.find((entry) => entry.id === request.itemId);
                    return (
                      <div className="request-row" key={request.id}>
                        <div className="request-person"><span className="person-initial">{request.requester.charAt(0)}</span><div><strong>{request.requester}</strong><small>{item?.name} · {request.amount}% · {request.createdAt}</small></div></div>
                        <div className="request-actions"><span className={`state-pill ${requestTone(request.state)}`}>{requestLabel(request.state)}</span>{request.state === "pending" && <button type="button" className="mini-action approve" onClick={() => approveRequest(request.id)}>Approve</button>}{request.state === "approved" && <button type="button" className="mini-action consume" onClick={() => consumeRequest(request.id)}>Mark eaten</button>}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <aside className="casefile-section">
            <div className="section-heading"><div><p className="section-kicker">REVIEWER CONTROLS</p><h2>Stress the rules</h2></div></div>
            <p className="case-intro">Each test changes the visible record. The outcome explains the rule that kept the state correct.</p>

            <div className="scenario-stack">
              <article className="scenario-card scenario-one">
                <div className="scenario-number">01</div><div><h3>One last slice. Two claims.</h3><p>Pizza free: <strong>{pizzaFree}%</strong> of 25% on the shelf.</p></div>
                <button type="button" className="scenario-button" onClick={runCollisionTest}>Run collision test <ArrowRight size={16} /></button>
                <small><Check size={14} /> Reserves the portion before approval.</small>
              </article>
              <article className="scenario-card scenario-two">
                <div className="scenario-number">02</div><div><h3>Approval that outlives dinner.</h3><p>{pastaRequest ? "A 50% pasta approval is active." : "No pasta approval is currently active."}</p></div>
                <div className="button-pair"><button type="button" className="scenario-button light" onClick={createPastaApproval}>Approve 50% pasta</button><button type="button" className="icon-danger" aria-label="Mark pasta spoiled" onClick={spoilPasta}><AlertTriangle size={17} /></button></div>
                <small><Clock3 size={14} /> Spoilage expires any unclaimed approval.</small>
              </article>
              <article className="scenario-card scenario-three">
                <div className="scenario-number">03</div><div><h3>Same name. Different bottle.</h3><p>Two ketchup records use immutable physical IDs.</p></div>
                <button type="button" className="scenario-button light" onClick={useIdentifiedKetchup}>Use 20% from KCH-103 <ArrowRight size={16} /></button>
                <small><PackageCheck size={14} /> KCH-102 stays untouched.</small>
              </article>
              <article className="scenario-card scenario-four">
                <div className="scenario-number">04</div><div><h3>The app says it exists. The fridge says no.</h3><p>Orange juice is still {items.find((item) => item.id === "OJU-077")?.onShelf}% on the digital record.</p></div>
                <button type="button" className="scenario-button danger" onClick={reconcileOrangeJuice}>Reconcile as gone <X size={16} /></button>
                <small><ShieldCheck size={14} /> Reality corrects the system of record.</small>
              </article>
            </div>
          </aside>
        </div>

        <section className="outcome-banner" aria-live="polite"><span className="outcome-label">LATEST OUTCOME</span><p>{lastOutcome}</p></section>

        <section className="audit-section">
          <div className="audit-title"><div><p className="section-kicker">PERMANENT NOTES</p><h2>Evidence trail</h2></div><img src="/manus-storage/fridgepolice-audit-paper_f922932d.png" alt="" /></div>
          <div className="event-list">
            {events.map((event) => <article className={`event-row event-${event.tone}`} key={event.id}><span className="event-time">{event.time}</span><span className="event-rule" /><div><strong>{event.scenario}</strong><p>{event.message}</p></div></article>)}
          </div>
        </section>
      </main>

      <footer><span>FRIDGEPOLICE / PROTOTYPE 01</span><span>Built to survive actual roommate behavior.</span><Utensils size={15} /></footer>
    </div>
  );
}
