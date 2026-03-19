# ZenPulse: AI Meditation App

`ZenPulse` — standalone Expo-прототип мобильного приложения для тестового задания. Проект показывает paywall-flow, библиотеку медитаций с lock-state и mock-first `AI Настрой дня`.

## Stack

- `Expo 55`
- `React Native 0.83`
- `Expo Router`
- `TypeScript` в strict-режиме
- `expo-glass-effect`
- `react-native-safe-area-context`
- `expo-linear-gradient`
- `eslint + eslint-config-expo`

## Quick Start

```bash
cd /Users/geekcoder/Documents/Workspaces/ZenPulse
npm install
npm run start
```

Дополнительно:

```bash
npm run ios
npm run web
npm run lint
npm run typecheck
```

## Demo Flow

1. Первый вход открывает экран `Медитации`.
2. Без подписки premium-карточки визуально заблокированы и ведут на `Paywall`.
3. Выберите `Monthly` или `Yearly`.
4. Нажмите `Попробовать бесплатно`, чтобы имитировать успешную покупку.
5. Вернитесь в библиотеку и откройте любую premium-сессию.
6. Из библиотеки или сессии перейдите в `AI Настрой дня` и сгенерируйте аффирмацию.

## What Was Implemented

- Экран `Paywall` с premium messaging, выбором двух тарифов и mock purchase.
- Экран `Meditations / Медитации` со списком сессий, локальными assets, AI entry-point и lock-state для premium карточек.
- Экран `AI Mood` с `MockAffirmationProvider`, выбором из 3 emoji-состояний, loading-state и повторной генерацией.
- Safe area baseline, адаптация под маленькие и большие экраны, строгая типизация.
- `DOCS` как policy-first/spec-first слой до и вокруг кода.

## Deliverables Checklist

- [x] Рабочий Expo-проект в отдельной папке
- [x] 3 ключевых экрана из ТЗ
- [x] Mock subscription flow
- [x] Mock AI affirmation flow
- [x] README с run instructions
- [x] README с ответом на контрольный вопрос
- [x] Документация в `DOCS`
- [ ] Screencast процесса 7–12 минут
- [ ] Несколько коммитов с пошаговой историей
- [ ] Финальные скриншоты или короткое demo-видео

## AI Workflow

- Основной фокус был на быстром, но контролируемом scaffold-first подходе: сначала создать стабильный Expo baseline, затем заменить template на доменные экраны и чистые интерфейсы.
- Для `AI Mood` был выбран `mock-first adapter`, потому что мобильный клиент не должен хранить production API key, а для тестового задания важнее предсказуемый UX и архитектурная готовность к future backend proxy.
- В документации зафиксированы `MUST/SHOULD/MAY` требования, чтобы код оставался следствием спецификации, а не наоборот.

## Контрольный вопрос

ИИ хуже всего справляется с мобильной вёрсткой там, где одновременно важны `SafeArea`, небольшие экраны, длинные тексты и визуально “дорогие” композиции с крупной типографикой. Самые рискованные места:

- hero-блоки, которые легко переполняются на `iPhone SE`;
- CTA и табы/чипы, которые могут уехать под home indicator;
- карточки со смешанным контентом, когда заголовок, duration и lock-state конкурируют за место;
- попытка использовать фиксированные размеры вместо адаптации к width.

Чтобы это не сломалось, я контролировал результат через:

- `react-native-safe-area-context` вместо устаревшего `SafeAreaView`;
- ограничение количества контента на экране и явные `lineHeight`;
- ручную проверку экранов в iOS simulator;
- визуальную проверку сценариев для узкого и широкого экрана как обязательный acceptance gate.

## Screencast Checklist

- Показать эмулятор или устройство вместе с кодом.
- Показать reviewer path `Meditations -> Paywall -> premium session -> AI Mood`.
- Показать, что выбор тарифа меняет visual state.
- Показать locked и unlocked состояния одной и той же premium-сессии.
- Показать, как проверялась верстка на узком и широком layout.
- Объяснить, почему `AI Mood` сделан через mock adapter, а не live key в клиенте.

## Screenshots / Demo Notes

- Для финальной сдачи стоит записать короткий demo-flow именно в мобильном viewport.
- Если в локальной среде iOS simulator нестабилен, можно использовать `Expo Go` на физическом устройстве.

## Docs Map

- [DOCS/README.md](/Users/geekcoder/Documents/Workspaces/ZenPulse/DOCS/README.md)
- [DOCS/PRODUCT/PRD.md](/Users/geekcoder/Documents/Workspaces/ZenPulse/DOCS/PRODUCT/PRD.md)
- [DOCS/ENGINEERING/TECH_SPEC.md](/Users/geekcoder/Documents/Workspaces/ZenPulse/DOCS/ENGINEERING/TECH_SPEC.md)
- [DOCS/DESIGN/UI_SPEC.md](/Users/geekcoder/Documents/Workspaces/ZenPulse/DOCS/DESIGN/UI_SPEC.md)
- [DOCS/OPERATIONS/DELIVERY_CHECKLIST.md](/Users/geekcoder/Documents/Workspaces/ZenPulse/DOCS/OPERATIONS/DELIVERY_CHECKLIST.md)
