# Delivery Checklist

Ключевые слова `MUST`, `SHOULD`, `MAY` интерпретируются по BCP 14 / RFC 8174, когда записаны в верхнем регистре.

## Runbook

```bash
cd /Users/geekcoder/Documents/Workspaces/ZenPulse
npm install
npm run start
```

## Definition of Done

- Project MUST start through Expo.
- Core flow MUST work: `Meditations -> locked premium -> Paywall -> unlock -> premium session -> AI Mood`.
- Locked premium content MUST route the user back to `Paywall` while unsubscribed.
- README MUST explain mobile layout constraints and AI decisions.
- `npm run lint` and `npm run typecheck` MUST pass.

## Demo Script

1. Open app from clean state.
2. Show `Meditations` as the default entry and explain free vs premium cards.
3. Open a locked premium card and land on `Paywall`.
4. Switch between `Monthly` and `Yearly`, then trigger mock unlock through `Попробовать бесплатно`.
5. Open the unlocked premium session.
6. Open `AI Mood` and generate at least one affirmation.

## Screencast Checklist

- Show both code and emulator/device.
- Narrate how AI tools were used to accelerate layout and logic.
- Mention safe-area and small-screen verification.
- Mention why live API key in mobile client was intentionally avoided.

## Screenshot Checklist

- `Meditations` with visible locked premium card.
- `Paywall` with yearly plan selected.
- Premium session after unlock.
- `AI Mood` with generated affirmation.
