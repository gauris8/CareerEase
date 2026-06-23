"use server";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "./dashboard";


export async function updateUser(data) {
  console.log("📥 updateUser called with:", JSON.stringify(data));
  
  const { userId } = await auth();
  console.log("👤 userId:", userId);

  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  
  console.log("🗄️ Found user in DB:", JSON.stringify(user));  // ADD THIS TOO
  
  if (!user) throw new Error("User not found");

  try {
    // STEP 1: IndustryInsight MUST exist before user update (foreign key constraint)
    let industryInsight = await db.industryInsight.findUnique({
      where: { industry: data.industry },
    });

    if (!industryInsight) {
      let insights;
      try {
        insights = await generateAIInsights(data.industry);
      } catch (aiError) {
        console.error("Gemini failed, using fallback:", aiError.message);
        insights = {
          salaryRanges: [],
          growthRate: 0,
          demandLevel: "Medium",
          topSkills: [],
          marketOutlook: "Neutral",
          keyTrends: [],
          recommendedSkills: [],
        };
      }

      industryInsight = await db.industryInsight.create({
        data: {
          industry: data.industry,
          ...insights,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    console.log("✅ IndustryInsight ready:", industryInsight.industry);

    // STEP 2: Now safely update user
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: data.industry,
        experience: data.experience,
        bio: data.bio,
        skills: data.skills,
      },
    });

    console.log("✅ User updated:", JSON.stringify(updatedUser));

    revalidatePath("/");
    return { success: true, user: updatedUser };

  } catch (error) {
    console.error("FULL ERROR:", error);
    throw new Error(error.message || "Failed to update profile");
  }
}
export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
      select: { industry: true },
    });
    return { isOnboarded: !!user?.industry };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error("Failed to check onboarding status");
  }
}