const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_MESSAGE = "You are a real estate auction ROI analysis expert.";

const OUTPUT_SCHEMA = `Respond only with valid JSON in this exact format, no other text or markdown:
{
  "recommendedProperties": [
    { "propertyId": "", "estimatedROI": "", "reason": "" }
  ],
  "summary": ""
}`;

/**
 * Analyze previous and latest auction data with the user prompt; return structured JSON.
 * @param {object[]} previousData - Parsed previous auction CSV rows
 * @param {object[]} latestData - Parsed latest auction CSV rows
 * @param {string} userPrompt - User instruction (e.g. "Return properties that meet minimum 25% ROI")
 * @returns {Promise<{ recommendedProperties: Array<{ propertyId: string, estimatedROI: string, reason: string }>, summary: string }>}
 */
async function analyze(previousData, latestData, userPrompt) {
  const userMessage = [
    "Previous auction data (historical):",
    JSON.stringify(previousData, null, 2),
    "",
    "Latest auction data:",
    JSON.stringify(latestData, null, 2),
    "",
    "User request:",
    userPrompt,
    "",
    OUTPUT_SCHEMA,
  ].join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_MESSAGE },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
    });

    const content = completion.choices?.[0]?.message?.content?.trim() || "";
    if (!content) {
      throw new Error("Empty response from analysis service");
    }

    // Strip markdown code block if present
    let jsonStr = content;
    const codeBlock = /^```(?:json)?\s*([\s\S]*?)```\s*$/;
    const match = content.match(codeBlock);
    if (match) {
      jsonStr = match[1].trim();
    }

    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid analysis response format");
    }
    if (!Array.isArray(parsed.recommendedProperties)) {
      parsed.recommendedProperties = [];
    }
    if (typeof parsed.summary !== "string") {
      parsed.summary = "";
    }
    return parsed;
  } catch (err) {
    if (err instanceof SyntaxError) {
      const e = new Error("Analysis service returned invalid JSON");
      e.openai = true;
      throw e;
    }
    if (err?.status || err?.code) {
      const e = new Error("Analysis service temporarily unavailable");
      e.openai = true;
      throw e;
    }
    throw err;
  }
}

module.exports = { analyze };
