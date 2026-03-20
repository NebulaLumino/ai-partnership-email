import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { yourCompany, targetCompany, partnershipType, valueExchange } = await req.json();
    if (!yourCompany?.trim() || !targetCompany?.trim()) {
      return NextResponse.json({ error: "Both your company and target company are required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert business development copywriter. Write warm, professional, and compelling partnership outreach emails that get responses.`,
        },
        {
          role: "user",
          content: `Write a complete partnership outreach email package for:

**Your Company:** ${yourCompany}
**Target Company:** ${targetCompany}
**Partnership Type:** ${partnershipType || "Strategic partnership"}
**Value Exchange:** ${valueExchange || "Mutual benefit, co-marketing, lead sharing"}

Generate ALL of the following:

## 1. Initial Outreach Email
Full email including:
- Subject line (with 2 variants for A/B)
- Personalized opening line (reference something specific about the target company)
- Body (problem/opportunity → your solution → partnership idea → specific ask)
- Signature block

## 2. Follow-up Email #1 (3-5 days later)
Reminder follow-up referencing the initial email.

## 3. Follow-up Email #2 (7-10 days after that)
More value-forward follow-up with new angle or data point.

## 4. Breakup Email (final attempt)
Polite close-out that leaves the door open.

## 5. LinkedIn Connection Request Note
Short, personalized LinkedIn outreach to accompany connection request.

## Tips for This Outreach
- Best day/time to send
- Personalization angles to try
- What to do if they respond
- Common mistakes to avoid

Write each email to be 150-250 words. Make them warm but professional, specific but not presumptuous.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.72,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
