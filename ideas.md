# FridgePolice — Design Direction

## Three visual approaches

| Theme Name | Very Brief Intro | Probability |
|---|---|---:|
| The Evidence Board | A warm, tactile operations board that makes each food-state transition feel documented and accountable. It turns shared-fridge chaos into a set of legible, auditable decisions. | 0.07 |
| Domestic Utility | A calm, paper-and-ink household ledger inspired by grocery lists, pantry labels, and kitchen notes. It is deliberately friendly rather than punitive. | 0.03 |
| Cold Storage Control | A sparse, high-contrast industrial console that treats the refrigerator as a monitored system. It is precise, alert-driven, and intentionally serious. | 0.09 |

## Chosen approach — The Evidence Board

### Design Movement

This interface draws on **editorial information design and contemporary operations-room tooling**, softened by the material cues of a shared kitchen. It should feel like a fair record of what happened, not a surveillance dashboard.

### Core Principles

1. Every allocation, expiry, and reconciliation is made visibly accountable through explicit status, timestamps, and clear ownership.
2. Information is arranged as an asymmetric work surface: active inventory dominates while scenario tools operate as a connected case file.
3. Alert states communicate severity through disciplined color and language instead of alarmist visual noise.
4. The interface offers direct manipulation and immediate feedback so that correcting the digital record is simpler than ignoring it.

### Color Philosophy

The palette anchors on **ink navy** and **warm parchment**, which establish trust and legibility. A distinctive **fridge teal** is reserved for confirmed, healthy inventory; burnished amber communicates reservations and ageing food; tomato red is restricted to irreversible loss, conflict prevention, and missing items. The restrained warm/cool contrast makes the product feel domestic but operationally credible.

### Layout Paradigm

Use an **evidence-board workspace** rather than a centered marketing layout. A slim top record bar establishes context, then the page breaks into an uneven desktop canvas: a wide inventory rail at left and a narrower actions/case-history rail at right. Scenario demonstrations sit in an expanding lower strip that reads as a connected incident dossier. On small screens, these rails collapse into a deliberate vertical sequence without hiding the logic.

### Signature Elements

1. A small square badge made from a fridge outline and a verification tick, used as the product mark.
2. Numbered scenario chips and thin connector rules that make cause-and-effect feel traceable.
3. Material label-style item IDs such as `FRG-041` that visibly distinguish identical physical items.

### Interaction Philosophy

Interactions should behave like making an entry in a trusted shared ledger. Actions open no unnecessary screens; they update the record in place and surface exactly why an action succeeded, failed, expired, or corrected reality. Destructive actions require a clear confirmation in context and preserve an event log instead of silently changing history.

### Animation

Use short 160–240ms transform-and-opacity transitions with a confident ease-out. Inventory rows should gently lift on hover; status changes should fade and slide in from the relevant card edge; incident notes should appear as an ordered cascade. Avoid decorative looping motion. Respect reduced-motion settings by retaining all state feedback without movement.

### Typography System

Use **DM Serif Display** for compact editorial headings and **DM Sans** for the interface body, data, and controls. Headings use high contrast with tight tracking; labels use small uppercase DM Sans with generous letter spacing; figures use tabular numerals where available. The pairing creates a household-report tone without using generic interface typography.

### Brand Essence

**FridgePolice is the accountable shared-fridge record for roommates who want fairness without the awkwardness.** Its personality is **clear, fair, and composed**.

### Brand Voice

The voice is direct, lightly human, and evidence-based. Headlines state the current reality; controls name their consequence; microcopy explains the system rule in plain language.

> “One last slice. One confirmed claim.”

> “Reality changed? Reconcile the record.”

### Wordmark & Logo

The mark is a bold teal refrigerator silhouette interrupted by a small white verification tick, as if a checklist has been stamped into the door. The wordmark pairs the serif product name with a compact mono-styled record number when used in full lockup; it is never a default-font treatment.

### Signature Brand Color

**Fridge Teal — `#087E77`** is the ownable confirmation color for trusted inventory and verified actions.
