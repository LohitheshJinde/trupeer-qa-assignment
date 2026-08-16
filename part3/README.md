
# Part 3 — AI-Augmented Testing

Part 3 validates Trupeer's AI-powered script modification feature.

The main challenge is that the generated script is nondeterministic. Therefore, an exact string comparison is not appropriate.

Instead, the test uses Gemini as an LLM-based evaluator.

## Flow

```text
Original Script
       │
       ▼
Trupeer "Modify Script with AI"
       │
       ▼
AI-generated Script
       │
       ├──────── Original Script
       ├──────── User Prompt
       └──────── AI Output
                    │
                    ▼
              Gemini Judge
                    │
                    ▼
          Structured Validation
                    │
                    ▼
             PASS / FAIL
             Confidence
```

## Test Prompts

Four different modification scenarios are tested:

1. **Make this script more professional**
2. **Add a clear call to action at the end**
3. **Make this script more concise**
4. **Translate this script to Spanish**

Each scenario starts from the original script rather than using the previous prompt's output as input.

The video is reopened between scenarios to ensure the tests are independent.

---

## AI Validation Rubric

Gemini evaluates each Trupeer-generated script against four criteria.

### Intent

Does the modified script correctly follow the user's requested modification?

### Coherence

Is the output grammatically correct, coherent, natural, and readable?

### Core Information

Does the modified script preserve the important information from the original script?

### Meaningful Change

Is the output meaningfully different from the original while still fulfilling the requested modification?

The LLM returns structured JSON containing:

- Per-criterion pass/fail
- Explanation for each criterion
- Overall pass/fail
- Confidence score

Example:

```json
{
  "intent": {
    "pass": true,
    "explanation": "The requested modification was applied."
  },
  "coherence": {
    "pass": true,
    "explanation": "The output is grammatically correct and natural."
  },
  "coreInformation": {
    "pass": true,
    "explanation": "The important information was preserved."
  },
  "meaningfulChange": {
    "pass": true,
    "explanation": "The output is meaningfully different."
  },
  "confidence": 0.98,
  "overallPass": true
}
```

---

# CI Confidence Gate

The current confidence threshold is **90%**.

A test passes the CI gate only when both conditions are satisfied:

```text
LLM Verdict = PASS
        AND
Confidence >= 90%
        ↓
     CI PASS
```

The confidence threshold is deliberately separated from the LLM's overall verdict. This prevents a passing judgement with very low confidence from automatically being treated as a reliable CI result.

For a production system, I would calibrate this threshold using historical results and human-reviewed examples rather than treating 90% as a universally correct value.

---

# Handling LLM / Human Disagreement

The LLM judge should be treated as an evaluation aid, not as an absolute source of truth.

If a human reviewer disagrees with the LLM:

- A human reviewer has final authority.
- An LLM PASS with a human FAIL should be investigated as a potential false positive.
- An LLM FAIL with a human PASS should be investigated as a potential false negative.
- Repeated disagreements should be used to improve the rubric, evaluation prompt, or examples.
- Low-confidence evaluations can be classified as inconclusive instead of automatically blocking a release.

For CI gating, I would initially use a 90% confidence threshold and monitor false-positive and false-negative rates before tightening or loosening it.

---

# Part 3 Sample Result

A sample run is included under:

```text
part3/output/sample-output.txt
```

The sample run tested four prompts.

## Results

| Prompt | Result | Confidence |
|---|---|---:|
| Make this script more professional | PASS | 98% |
| Add a clear call to action at the end | PASS | 98% |
| Make this script more concise | PASS | 95% |
| Translate this script to Spanish | PASS | 100% |

**Overall: 4/4 PASS**

**Average confidence: 97.8%**

The sample output contains the generated scripts, individual rubric results, confidence scores, and CI gate results.

---

# Project Structure

```text
trupeer-qa-assignment/
│
├── README.md
│
├── part1/
│   └── ...
│
├── part2/
│   ├── pages/
│   │   ├── LoginPage.ts
│   │   ├── DashboardPage.ts
│   │   └── EditorPage.ts
│   │
│   ├── tests/
│   │   └── trupeer.spec.ts
│   │
│   ├── playwright.config.ts
│   ├── package.json
│   └── ...
│
└── part3/
    ├── pages/
    │   ├── LoginPage.ts
    │   ├── DashboardPage.ts
    │   └── EditorPage.ts
    │
    ├── output/
    │   └── sample-output.txt
    │
    ├── llmJudge.ts
    ├── validate.ts
    ├── package.json
    └── ...
```

---

# Setup

## Prerequisites

- Node.js
- npm
- A Trupeer account containing the video created during Part 1
- A Gemini API key for Part 3

---

Navigate to the Part 3 directory:

```bash
cd part3
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
TRUPEER_EMAIL=your_email
TRUPEER_PASSWORD=your_password
GEMINI_API_KEY=your_gemini_api_key
```

Run the AI validation:

```bash
npm run validate
```

The command:

1. Launches the browser.
2. Logs into Trupeer.
3. Opens the existing video.
4. Captures the original script.
5. Sends multiple prompts to Trupeer's AI script modification feature.
6. Captures each generated script.
7. Sends the original script, prompt, and generated output to Gemini.
8. Evaluates the output against the validation rubric.
9. Prints a per-prompt result and overall summary.
10. Generates a sample output file.

The generated report is written to:

```text
part3/output/sample-output.txt
```