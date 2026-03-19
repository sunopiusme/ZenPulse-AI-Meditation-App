import type { AccentRole } from "../../theme/contracts";

export type MeditationSession = {
  id: string;
  title: string;
  durationMin: number;
  category: string;
  premium: boolean;
  accentRole: AccentRole;
  tagline: string;
  description: string;
  benefit: string;
  guideName: string;
  steps: string[];
};
