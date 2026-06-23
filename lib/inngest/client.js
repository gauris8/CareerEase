import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "careerease", // Unique app ID
  name: "careerease",
  credentials: {
    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
    },
  },
});
