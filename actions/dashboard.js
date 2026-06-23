"use server";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const generateAIInsights = async (industry) => {
  console.log("🔑 GROQ KEY EXISTS:", !!process.env.GROQ_API_KEY);
  console.log("🏭 Generating insights for:", industry);

  const prompt = `
    Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
    {
      "salaryRanges": [
        { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
      ],
      "growthRate": number,
      "demandLevel": "High" | "Medium" | "Low",
      "topSkills": ["skill1", "skill2"],
      "marketOutlook": "Positive" | "Neutral" | "Negative",
      "keyTrends": ["trend1", "trend2"],
      "recommendedSkills": ["skill1", "skill2"]
    }
    IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
    Include at least 5 common roles for salary ranges.
    Growth rate should be a percentage between 1 and 30.
    Include at least 5 skills and trends.
  `;

  let attempt = 0;
  while (attempt < 3) {
    try {
      const result = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      const text = result.choices[0].message.content;
      console.log("✅ Groq raw response:", text.substring(0, 200));

      const cleanedText = text
        .replace(/```(?:json)?\n?/g, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleanedText);
      console.log("✅ Parsed successfully!");
      return parsed;

    } catch (error) {
      attempt++;
      console.error(`❌ Attempt ${attempt} failed:`, error.message);
      if (attempt >= 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: { industryInsight: true },
  });

  if (!user) throw new Error("User not found");

  if (!user.industry) {
    throw new Error("No industry set. Please complete onboarding.");
  }

  const hasValidInsights =
    user.industryInsight &&
    user.industryInsight.salaryRanges?.length > 0 &&
    user.industryInsight.growthRate > 0;

  if (!hasValidInsights) {
    console.log("⚠️ No valid insights, generating from Groq...");

    if (user.industryInsight) {
      await db.industryInsight.deleteMany({
        where: { industry: user.industry },
      });
    }

    const insights = await generateAIInsights(user.industry);

    const industryInsight = await db.industryInsight.create({
      data: {
        industry: user.industry,
        ...insights,
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return industryInsight;
  }

  return user.industryInsight;
}