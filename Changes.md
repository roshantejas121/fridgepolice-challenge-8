# FridgePolice — Implementation Notes

## What this prototype does

FridgePolice is a client-side roommate food-tracking prototype. It displays item-level fridge inventory, creates portion reservations, records approvals and consumption, and keeps a chronological audit trail. The state is intentionally held in memory for this challenge, but the rules model the same integrity constraints a backed service would enforce.

| Domain object | Key fields | Why it matters |
|---|---|---|
| Food item | Immutable item ID, owner, on-shelf percentage, expiry date | The ID represents one physical object, not merely an item name. |
| Portion request | Item ID, requester, percentage, state | It is the allocation record and may move through pending, approved, consumed, expired, or cancelled states. |
| Audit event | Time, scenario, outcome | It makes automated state changes and human corrections visible and reviewable. |

## Scenario 1 — Concurrency collision

The **Run collision test** control submits Jordan's and Casey's requests against the same current pizza state. A reservation is counted immediately while a request is pending or approved, so the free amount is calculated as:

> `free portion = on-shelf portion − sum(active reservations)`

The first 25% request receives the only available reservation. The second request is rejected because the calculation is repeated after the first reservation is recorded. The approval action does not create a new allocation; it confirms the already held reservation. This prevents the same last slice from being promised twice.

## Scenario 2 — Spoilage ghost

The **Approve 50% pasta** action creates an approved, but unconsumed, reservation. **Mark pasta spoiled** changes the physical inventory to zero and expires all active approved or pending pasta requests in the same operation. The expired reservation no longer counts as an active entitlement or a cost allocation. The audit note explains that the food was discarded rather than consumed.

## Scenario 3 — Identical item ambiguity

The two ketchup bottles deliberately share the same display name but have different immutable labels: `KCH-102` and `KCH-103`. The inventory cards also identify the owner. The **Use 20% from KCH-103** control changes only that specific item's quantity. Therefore, a real-world action can be tied to an individual record even when two items look alike.

## Scenario 4 — Reality desync

The orange juice starts as available in the digital record. **Reconcile orange juice as gone** sets its on-shelf quantity to zero and adds a permanent reconciliation event. This intentionally does not pretend to know who consumed the item; it prioritizes making the current inventory truthful before future approvals or cost allocations rely on it.

## Engineering decisions and assumptions

This is a single-browser prototype, so JavaScript state updates are deterministic and synchronous. In a production service, the same reservation check must happen inside one transactional, conditional database update or other serialized operation; a UI-only check would not be sufficient across devices. Every percentage in this prototype represents a portion of one individual item. An item that is reconciled as missing or spoiled is never automatically restored. The **Reset workspace** control restores the original mock state to make all four scenarios repeatable for a reviewer.

## How correctness is maintained

Correctness comes from protecting the item record as the source of truth, counting active reservations before approving additional use, assigning immutable physical-item IDs, and treating reconciliation as a first-class event. The visible event trail is not merely decorative: it documents exactly why inventory or a request state changed.
