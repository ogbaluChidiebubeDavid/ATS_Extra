import { Router, type IRouter } from "express";
import {
  AnalyzeCVBody,
  AnalyzeCVResponse,
  RewriteCVBody,
  RewriteCVResponse,
  GenerateCoverLetterBody,
  GenerateCoverLetterResponse,
  ExtractPdfTextBody,
  ExtractPdfTextResponse,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/ats/extract-pdf", async (req, res): Promise<void> => {
  const parsed = ExtractPdfTextBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const apiKey = process.env.APYHUB_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "ApyHub API key not configured" });
    return;
  }

  try {
    const { fileBase64 } = parsed.data;

    const response = await fetch(
      "https://api.apyhub.com/extract/text/pdf/base64?output=text",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apy-token": apiKey,
        },
        body: JSON.stringify({ file: fileBase64 }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      req.log.error({ status: response.status, error: errorText }, "ApyHub PDF extraction failed");
      res.status(500).json({ error: "Failed to extract text from PDF" });
      return;
    }

    const data = await response.json() as { data?: string; text?: string };
    const text = data.data ?? data.text ?? "";

    res.json(ExtractPdfTextResponse.parse({ text }));
  } catch (err) {
    req.log.error({ err }, "PDF extraction error");
    res.status(500).json({ error: "Failed to extract PDF text" });
  }
});

router.post("/ats/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeCVBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { cvText, jobDescription } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content: `You are an expert ATS (Applicant Tracking System) analyst. 
Analyze CVs against job descriptions with extreme precision.
Always respond with valid JSON only — no extra text, no markdown fences.`,
        },
        {
          role: "user",
          content: `Analyze this CV against the job description and return a JSON object with exactly these fields:
{
  "score": <number 0-100>,
  "matchedKeywords": [<strings>],
  "missingKeywords": [<strings>],
  "summary": "<brief analysis>",
  "suggestions": [<actionable strings>]
}

Rules:
- score: ATS match percentage based on keyword overlap, skills match, and experience alignment
- matchedKeywords: important keywords/skills from the job description that appear in the CV
- missingKeywords: critical keywords/skills from the job description NOT in the CV (focus on technical skills, tools, qualifications)
- summary: 2-3 sentences on overall fit
- suggestions: 3-5 specific, actionable improvements

CV:
${cvText}

Job Description:
${jobDescription}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    let parsed_result: {
      score?: unknown;
      matchedKeywords?: unknown;
      missingKeywords?: unknown;
      summary?: unknown;
      suggestions?: unknown;
    };

    try {
      parsed_result = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "AI returned invalid response" });
      return;
    }

    res.json(
      AnalyzeCVResponse.parse({
        score: parsed_result.score ?? 0,
        matchedKeywords: parsed_result.matchedKeywords ?? [],
        missingKeywords: parsed_result.missingKeywords ?? [],
        summary: parsed_result.summary ?? "",
        suggestions: parsed_result.suggestions ?? [],
      }),
    );
  } catch (err) {
    req.log.error({ err }, "CV analysis error");
    res.status(500).json({ error: "Failed to analyze CV" });
  }
});

router.post("/ats/rewrite", async (req, res): Promise<void> => {
  const parsed = RewriteCVBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { cvText, jobDescription, missingKeywords } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content: `You are an expert CV writer who specializes in ATS optimization.
Rewrite CVs to maximize ATS scores while maintaining authenticity.
Always respond with valid JSON only — no extra text, no markdown fences.`,
        },
        {
          role: "user",
          content: `Rewrite this CV to pass ATS filters for the given job description.

Return a JSON object with exactly these fields:
{
  "rewrittenCV": "<full rewritten CV text>",
  "changesHighlights": [<strings describing key changes made>]
}

Rules:
- Naturally integrate missing keywords: ${missingKeywords && missingKeywords.length > 0 ? missingKeywords.join(", ") : "see job description"}
- Keep the same structure and truthful content — just optimize phrasing and add relevant keywords
- Use strong action verbs and quantifiable achievements
- Match the terminology used in the job description
- changesHighlights: 3-5 specific changes you made and why

Original CV:
${cvText}

Target Job Description:
${jobDescription}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    let parsed_result: { rewrittenCV?: unknown; changesHighlights?: unknown };

    try {
      parsed_result = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI rewrite response");
      res.status(500).json({ error: "AI returned invalid response" });
      return;
    }

    res.json(
      RewriteCVResponse.parse({
        rewrittenCV: parsed_result.rewrittenCV ?? cvText,
        changesHighlights: parsed_result.changesHighlights ?? [],
      }),
    );
  } catch (err) {
    req.log.error({ err }, "CV rewrite error");
    res.status(500).json({ error: "Failed to rewrite CV" });
  }
});

router.post("/ats/cover-letter", async (req, res): Promise<void> => {
  const parsed = GenerateCoverLetterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { cvText, jobDescription, applicantName, companyName } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content: `You are an expert cover letter writer who crafts compelling, personalized cover letters.
Always respond with valid JSON only — no extra text, no markdown fences.`,
        },
        {
          role: "user",
          content: `Write a tailored cover letter for this applicant.

Return a JSON object with exactly this field:
{
  "coverLetter": "<full cover letter text>"
}

Rules:
- Address it to the hiring team${companyName ? ` at ${companyName}` : ""}
- Sign it with the name${applicantName ? ` "${applicantName}"` : " from the CV"}
- Reference specific skills and experiences from the CV that match the job requirements
- Show genuine enthusiasm for the role
- Keep it professional, concise (3-4 paragraphs), and ATS-friendly
- Include relevant keywords from the job description naturally

Applicant's CV:
${cvText}

Job Description:
${jobDescription}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    let parsed_result: { coverLetter?: unknown };

    try {
      parsed_result = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI cover letter response");
      res.status(500).json({ error: "AI returned invalid response" });
      return;
    }

    res.json(
      GenerateCoverLetterResponse.parse({
        coverLetter: parsed_result.coverLetter ?? "",
      }),
    );
  } catch (err) {
    req.log.error({ err }, "Cover letter generation error");
    res.status(500).json({ error: "Failed to generate cover letter" });
  }
});

export default router;
