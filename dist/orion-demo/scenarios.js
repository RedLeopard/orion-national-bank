// Shared, fictional test fixtures for both views. No requests leave the browser.
const paths = {
  fraud: {
    label: 'I don’t recognize a charge',
    ask: 'I don’t recognize this charge.',
    detail: 'Northstar Supply · $84.20 · Dec 29',
    clarify: 'Does anyone you authorized to use this card recognize the purchase at Northstar Supply?',
    response: 'No, nobody recognizes it.',
    rule: 'Classify as possible fraud.',
    queue: 'Fraud review',
    reason: 'The cardholder denies making the purchase.',
    next: 'Verify identity before discussing activity.',
    summary: 'Unrecognized purchase',
    reply: 'I see you’re asking about Northstar Supply. I’ll verify your identity before we review the transaction together.'
  },
  duplicate: {
    label: 'I was charged twice',
    ask: 'The same purchase appears twice.',
    detail: 'Orbit Coffee · $6.50 twice · Dec 29',
    clarify: 'Do both entries at Orbit Coffee show as posted?',
    response: 'Yes, both are posted.',
    rule: 'Flag a possible duplicate.',
    queue: 'Card disputes',
    reason: 'The cardholder recognizes one purchase and sees two posted charges.',
    next: 'Verify identity, then compare posting records.',
    summary: 'Two posted charges for one purchase',
    reply: 'I see two entries were reported for one purchase. After verification, I’ll compare the posting records. There’s no refund decision yet.'
  },
  lost: {
    label: 'I can’t find my card',
    ask: 'I can’t find my card.',
    detail: 'Physical card · Last seen Dec 29',
    clarify: 'Have you noticed any unfamiliar charges since you last saw the card?',
    response: 'No, I haven’t seen any.',
    rule: 'Identify a lost card report.',
    queue: 'Lost card support',
    reason: 'The card is missing. The customer reports no suspicious activity.',
    next: 'Verify identity before offering card controls.',
    summary: 'Missing card, no suspicious activity reported',
    reply: 'I understand your card is missing. I’ll verify your identity before we discuss a lock or replacement. The card status hasn’t changed.'
  }
};
function handoff(item) {
  return 'Card ending 0427 · ' + item.summary + ' · Identity unverified · No action taken';
}
