import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { productType, trialLength, activationMilestone, upsellMoments, upgradePath } = await req.json();
    if (!productType) return NextResponse.json({ error: "Product type is required." }, { status: 400 });

    const trialDaysMap: Record<string, string> = { "7": "Day 2, Day 4, Day 6", "14": "Day 3, Day 7, Day 10, Day 13", "30": "Day 3, Day 7, Day 14, Day 21, Day 27" };
    const trialDays = trialDaysMap[trialLength] || "Day 3, Day 7, Day 14, Day 27";

    const prompt = `You are an email copywriter specializing in trial-to-paid conversion. Generate a complete trial conversion email sequence.

**Product Type:** ${productType}
**Trial Length:** ${trialLength || 14} days
**Key Activation Milestone:** ${activationMilestone || "First meaningful action completed"}
**Expansion Upsell Moments:** ${upsellMoments || "When a team is invited, when storage is reached"}
**Upgrade Plan Path:** ${upgradePath || "Starter → Pro → Enterprise"}

Generate a complete sequence:
- Day 1: Welcome + Setup encouragement
- Day ${trialLength === "7" ? "2" : "3"}/${trialLength === "7" ? "4" : "7"}/${trialLength === "7" ? "6" : "14"}: Milestone activation emails
- Day ${trialLength === "7" ? "6" : "27"}: Urgency / "Trial ending soon" email
- Upgrade CTA email with plan comparison
- Post-trial win-back sequence (Day 1, Day 5, Day 14 after trial ends)

For each email:
- Subject line + preview text
- Send timing recommendation
- Full body copy (150-300 words)
- CTA button text
- A/B test subject line variant

Include upgrade path comparison copy and urgency triggers that feel genuine, not manipulative.`;

    const completion = await client.chat.completions.create({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.8 });
    const result = completion.choices[0]?.message?.content || "Failed to generate sequence.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
