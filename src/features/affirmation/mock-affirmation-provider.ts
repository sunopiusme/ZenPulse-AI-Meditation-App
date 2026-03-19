import { AffirmationProvider, AffirmationRequest, AffirmationResult } from "./types";

const messages: Record<AffirmationRequest["mood"], AffirmationResult> = {
  calm: {
    tone: "grounding",
    text: "Ты уже в хорошем ритме. Останься в нём ещё на три медленных вдоха и позволь тишине стать опорой.",
  },
  anxious: {
    tone: "uplifting",
    text: "Собери внимание в одну точку: вдох, плечи вниз, взгляд мягче. Ты не обязан решать весь день за одну минуту.",
  },
  tired: {
    tone: "restorative",
    text: "Сегодня достаточно быть бережным к себе. Выдохни длиннее, чем вдох, и разреши телу замедлиться без чувства вины.",
  },
};

class MockAffirmationProvider implements AffirmationProvider {
  async generate(input: AffirmationRequest): Promise<AffirmationResult> {
    await new Promise((resolve) => {
      setTimeout(resolve, 850);
    });

    const base = messages[input.mood];

    if (!input.userName) {
      return base;
    }

    return {
      ...base,
      text: `${input.userName}, ${base.text.charAt(0).toLowerCase()}${base.text.slice(1)}`,
    };
  }
}

export const mockAffirmationProvider = new MockAffirmationProvider();
