# Build journal

## December 30, 2026 · Environment and initial setup

- Confirmed an active Dynamics 365 Contact Center trial with one assigned license. The default environment had no Dataverse database.
- Created **Orion National Bank** as a separate subscription-based trial. Selected North America, enabled Dynamics 365 apps and chose **Contact Center Trial**. Microsoft assigned the United States region.
- The environment creation event took 28 seconds. The application setup was a separate step.
- Opened Copilot Service admin center and completed the contact center wizard. The welcome screen offered chat testing. No live conversation has been verified.
- Built an independent case study and simulation. Tested the fraud, duplicate charge and lost card handoffs in a browser.

## Next milestone · One live handoff

Use the first test in [the test plan](docs/test-plan.md). Record when the request reaches the representative, what earlier context is visible and whether the customer sees the reply. A readiness screen alone cannot close this milestone.

## Planned

1. Configure specialist queues, workstream rules and representative permissions.
2. Test missing context, unavailable representatives and after-hours handling.
3. Test voice separately and compare its handoff context with chat.
4. Document access controls, retention, recovery responsibilities and the effect of trial expiration.

