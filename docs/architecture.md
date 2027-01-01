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



## Target state and architecture decisions

Planning assumptions: 1,500 representatives, twelve banking applications and a goal of automating 50% of eligible interactions. This is a design case, not a production migration or measured automation result.

```mermaid
flowchart LR
  A[Voice and chat] --> B[Dynamics 365 Contact Center]
  subgraph MS[Microsoft engagement]
    B --- C[Copilot and routing]
    B --- D[Dataverse context]
  end
  B --> E[Bank-managed API policies and authorization]
  subgraph BANK[Bank-controlled services]
    E --> F[Isolated domain adapters]
    F --> G[Cards / fraud]
    F --> H[Disputes / billing]
    F --> I[Accounts / other systems]
  end
```

| Decision | Rationale | Tradeoff / validation |
| --- | --- | --- |
| Standalone Contact Center, bank-owned records | Limits CRM and ledger migration scope; Dataverse stores only permissible context | Integration and capacity must be tested; a combined Customer Service deployment may reduce integration effort but expands scope |
| Risk-tiered AI autonomy | Routine and verified permitted actions can be automated; bank APIs independently enforce entitlements, limits and approvals | Human approvals add latency; customer distress, uncertainty and requested escalation require handoff |
| Central policies, distributed execution | Separate API adapters and resource pools (bulkheads), circuit breakers and bounded retries limit cascading failures | More operational complexity; test dependency outages, rate limits, queues and recovery |
| Phased migration with coexistence | Contain exposure, compare against baseline and retain a tested fallback | Temporary duplicate platform cost; use explicit exit criteria before retiring legacy |

For a failed fraud service, continue account or billing work only where no fraud authorization dependency exists; fail closed for actions requiring it. For asynchronous dispute intake, use a durable queue, bounded retries and an idempotency key enforced by the bank, verify final state by reconciliation, and route unresolved requests to an owned exception queue. Never report a financial action completed before authoritative confirmation.

A go/no-go wave gate requires all critical journeys passing, zero unresolved critical defects, agreed operational targets, reconciliation and a rehearsed rollback. Obtain explicit bank acceptance of residual noncritical risks. Define recovery time and recovery point objectives with business owners; neither production recovery nor regional failover has been demonstrated.

Measure resolution and transfer acceptance, repeated questions, customer satisfaction, service error rate, backlog age, duplicate requests and cost per resolution. Compare licensing, telecom, AI, storage, connectors, integration and overlap costs; the 50% target is subordinate to safety and customer outcomes.

### Reference material

- [Riverty customer story](https://www.microsoft.com/en/customers/story/26321-riverty-dynamics-365-contact-center) — financial-services contact center transformation.
- [Banco PAN customer story](https://www.microsoft.com/en/customers/story/24200-banco-pan-dynamics-365-customer-service) — banking customer-service modernization (Customer Service, not evidence of standalone Contact Center).
- [Microsoft Digital Contact Center reference architectures](https://learn.microsoft.com/digital-contact-center-platform/guidance/).
- [Azure bulkhead pattern](https://learn.microsoft.com/azure/architecture/patterns/bulkhead).
- [Dataverse API limits](https://learn.microsoft.com/en-us/powerapps/developer/data-platform/api-limits) — honor throttling and Retry-After.
- [Dynamics 365 Contact Center pricing](https://www.microsoft.com/en-us/dynamics-365/products/contact-center/pricing) — verify current pricing and entitlements.

Vendor case outcomes do not establish Orion's performance. Only trial initialization and the browser simulation are evidenced here.
