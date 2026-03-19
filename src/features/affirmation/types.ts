export type MoodOption = "calm" | "anxious" | "tired";

export type AffirmationRequest = {
  mood: MoodOption;
  userName?: string;
};

export type AffirmationResult = {
  text: string;
  tone: "grounding" | "uplifting" | "restorative";
};

export interface AffirmationProvider {
  generate(input: AffirmationRequest): Promise<AffirmationResult>;
}
