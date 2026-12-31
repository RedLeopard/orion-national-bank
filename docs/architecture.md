# Handoff design

## Implemented boundaries

The Microsoft trial contains a separate Power Platform environment, Dataverse and the initialized contact center. The static portfolio and customer simulation run independently. The browser reads the same fixed scenarios for both the interactive diagram and the demo. It performs no account lookups, sends no conversation data and does not call the trial.

## Proposed live routing

```mermaid
flowchart TD
  A[Customer chat widget] --> B[Card support workstream]
  B --> C{Reason for contact}
  C -->|Unrecognized| D[Fraud review]
  C -->|Duplicate posting| E[Card disputes]
  C -->|Missing card| F[Lost card support]
  C -->|Unclear| G[General triage]
  D --> H{Specialist available?}
  E --> H
  F --> H
  G --> H
  H -->|Yes| I[Accept and review context]
  H -->|No| J[Show truthful wait or fallback]
  I --> K[Verify identity before action]
```

The three specialist paths are simulated. Triage and availability branches are design targets. In a future implementation, a lost card plus unrecognized purchases should trigger a fraud review with both reasons preserved. A missing or ambiguous intent should reach triage with the original customer statement.

## Ownership

| Decision | Proposed owner | Boundary |
| --- | --- | --- |
| Offer a conversation | Contact center operations | Workstream, queue membership, capacity and presence |
| Authorize a card action | Bank identity and card services | Independent verification and authorization |
| Record a dispute | Designated case platform | Owns the case identifier and resolution state |
| Preserve an audit trail | Operations and compliance | Correlate events using restricted identifiers and an approved retention period |

A handoff contains a reason, a masked fictional card reference, verification state and actions already taken. The demo always starts unverified. A chat transfer alone cannot authorize a refund, lock or replacement.

## Tradeoff

A single general queue is easier to staff during a lab test. Separate queues allow specialist ownership but can increase waits if a team is unavailable. Measure acceptance delay and repeated questions before recommending the split.

