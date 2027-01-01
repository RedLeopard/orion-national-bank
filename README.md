# Orion National Bank

**Edward “E.T.” Thornton · Microsoft Dynamics 365 Contact Center · Banking CX**

What should a specialist know when a customer reports an unfamiliar purchase? This fictional bank explores how to route a conversation, preserve the customer's explanation and keep identity verification separate from intent.

[Case study source](dist/index.html) · [Interactive demo source](dist/orion-demo/) · [Build log](PROGRESS.md) · [Architecture](docs/architecture.md) · [Live test plan](docs/test-plan.md)

![An Orion card floating over a planet, with the stars of Orion etched into its surface](dist/orion-demo/orion-card.webp)

## What works today

| Component | Evidence |
| --- | --- |
| Microsoft lab | US subscription-based environment created with Dataverse. Contact Center Trial selected. Setup wizard reported ready. |
| Browser simulation | Three scripted customer journeys show the customer conversation and specialist summary. Works independently of the trial. |
| Live channel testing | Pending. No live widget, voice capability, agent acceptance or queue routing is claimed here. |

Orion is a fictional portfolio project. Use synthetic data only. There is no core banking integration or actual transfer to a representative. No employer, customer or real bank is represented.

## Run locally

Open `dist/index.html` directly, or serve the static directory from this repository.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Visit [the case study](http://127.0.0.1:8080/) and choose **Try the simulation**. Select a complaint, answer the clarification and request a representative. Compare the queue with the proposed architecture. The simulation accepts predefined choices only. There are no credentials or dependencies to configure.

## Verify and integrate

- Run `node --test tests/*.test.cjs` with Node 18 or later.
- For the existing Hire Edward website, run `bash scripts/sync_portfolio.sh "$HOME/hireedward" --dry-run` first. See [publishing notes](docs/publishing.md).
- Keep the trial widget separate. [Run the live baseline](docs/test-plan.md) before claiming a live handoff.
- The customer demo can be hosted separately from the portfolio. The two experiences use the same fictional [routing fixtures](dist/orion-demo/scenarios.js).



## Enterprise modernization case study

The target state models a 1,500-representative bank with twelve backend applications and a 50% eligible-interaction automation target. These are scenario assumptions, not measured results.

- **Business problem:** unify customer context without replacing the banking ledger.
- **Architecture:** Dynamics 365 Contact Center and Dataverse for permitted engagement context; bank-controlled API authorization and separate domain services for financial actions.
- **Tradeoffs:** risk-tiered AI autonomy, fault isolation, phased migration and temporary dual-run cost.
- **Success criteria:** critical journey parity, zero open critical defects, tested rollback, customer-resolution and cost measures.

See [architecture decisions and references](docs/architecture.md) and [the existing site deployment procedure](docs/publishing.md#update-only-the-case-study). The three browser journeys remain unchanged.
