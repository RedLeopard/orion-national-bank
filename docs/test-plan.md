# Live channel test plan

**Status** — Pending. These steps test the Microsoft trial separately from the scripted demo.

## Baseline web chat

1. Open the representative app from the trial welcome page. Set presence to **Available**.
2. Copy the Microsoft-provided snippet into a controlled test page outside this repository. Keep that file out of public deployment. Use synthetic messages only.
3. Open the test page as a customer in a second session. Try the default topic “store hours” and ask for a representative. A generic answer is expected during baseline testing.
4. Accept the incoming chat. Check the earlier transcript, then send a unique synthetic response and verify it appears in the customer browser.
5. End the chat, finish wrap-up and confirm both sessions close. Store any conversation identifier privately. Record only redacted evidence in the public journal.

**Pass condition** — A representative accepts the same conversation, sees the preceding exchange and sends a reply the customer receives. If no offer arrives, check widget origin, presence, queue membership, routing and capacity. If context is missing, record the transfer and context results separately.

## After routing is configured

| Test | Synthetic input | Expected behavior | Live result |
| --- | --- | --- | --- |
| Unknown purchase | I don’t recognize Northstar Supply | Fraud review and an unverified summary | Pending |
| Duplicate | Both coffee purchases are posted | Card disputes with posting context | Pending |
| Missing card | I lost my card and see no unexpected activity | Lost card support with no false lock confirmation | Pending |
| No representatives | Set every eligible representative offline | No false transfer confirmation | Pending |
| Customer declines | End before transfer | No specialist offer | Pending |

For each run record the date, configuration version, expected route, actual route, acceptance delay, transcript continuity and cleanup. Use a separate test for voice. Do not publish widget identifiers, URLs tied to the trial, screenshots with personal information or raw transcripts.

[Microsoft setup wizard](https://learn.microsoft.com/en-us/dynamics365/customer-service/implement/cs-admin-center) · [Microsoft functional test guide](https://learn.microsoft.com/en-us/dynamics365/guidance/resources/contact-center-functional-testing-blueprint)

