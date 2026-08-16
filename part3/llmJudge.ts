import { GoogleGenAI } from '@google/genai';

export interface ValidationResult {
  criteria: {
    intent: {
      pass: boolean;
      explanation: string;
    };
    coherence: {
      pass: boolean;
      explanation: string;
    };
    coreInformation: {
      pass: boolean;
      explanation: string;
    };
    meaningfulChange: {
      pass: boolean;
      explanation: string;
    };
  };
  confidence: number;
  overallPass: boolean;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function judgeScript(
  originalScript: string,
  prompt: string,
  modifiedScript: string
): Promise<ValidationResult> {

  const instruction = `
You are an expert QA engineer evaluating an AI-powered script rewriting feature.

Evaluate the modified script against the original script and the user's requested modification.

ORIGINAL SCRIPT:
${originalScript}

USER PROMPT:
${prompt}

MODIFIED SCRIPT:
${modifiedScript}

Evaluate these four criteria:

1. intent
Does the modified script correctly follow the user's requested intent?

2. coherence
Is the modified script coherent, natural, and grammatically correct?

3. coreInformation
Does the modified script preserve the important information from the original script?

4. meaningfulChange
Is the output meaningfully different from the original while still fulfilling the request?

For each criterion:
- return pass=true or pass=false
- provide a short explanation

Also provide:
- confidence: a number from 0 to 1 representing your confidence in the evaluation
- overallPass: true only if all four criteria pass

Do not judge based on whether the wording is identical to an expected answer.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: instruction,
    config: {
      responseMimeType: 'application/json',
    },
  });

  if (!response.text) {
    throw new Error('Gemini returned an empty response.');
  }

  return JSON.parse(response.text) as ValidationResult;
}