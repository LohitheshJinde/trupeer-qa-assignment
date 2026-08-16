import 'dotenv/config';
import { chromium } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { judgeScript } from './llmJudge';
import fs from 'fs';
import path from 'path';

async function main() {
    const browser = await chromium.launch({
        headless: false,
    });

    const page = await browser.newPage();

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const editorPage = new EditorPage(page);

    try {
        // ==========================================
        // LOGIN
        // ==========================================

        console.log('Logging into Trupeer...');

        await loginPage.goto();

        await loginPage.login(
            process.env.TRUPEER_EMAIL!,
            process.env.TRUPEER_PASSWORD!
        );

        console.log('Login successful');

        // ==========================================
        // DASHBOARD
        // ==========================================

        await dashboardPage.expectDashboard();
        await dashboardPage.closeOnboardingPopup();

        console.log('Dashboard loaded');

        // ==========================================
        // OPEN VIDEO
        // ==========================================

        await dashboardPage.openExistingVideo();

        console.log('Video opened');

        // ==========================================
        // EDITOR
        // ==========================================

        await editorPage.expectEditorLoaded();

        console.log('Editor loaded successfully');

        // ==========================================
        // CAPTURE ORIGINAL SCRIPT
        // ==========================================

        const originalScript = await editorPage.getScript();

        console.log('\n===== ORIGINAL SCRIPT =====');
        console.log(originalScript);
        console.log('===========================\n');

        // ==========================================
        // PROMPTS TO TEST
        // ==========================================

        const prompts = [
            'Make this script more professional',
            'Add a clear call to action at the end',
            'Make this script more concise',
            'Translate this script to Spanish',
        ];

        const results: {
            prompt: string;
            modifiedScript: string;
            result: any;
        }[] = [];

        // ==========================================
        // RUN EACH PROMPT
        // ==========================================

        for (let i = 0; i < prompts.length; i++) {
            const prompt = prompts[i];

            console.log('\n========================================');
            console.log(`PROMPT ${i + 1}/${prompts.length}: ${prompt}`);
            console.log('========================================');

            // Generate modified script using Trupeer AI
            const modifiedScript = await editorPage.rewriteScript(prompt);

            console.log('\n===== AI MODIFIED SCRIPT =====');
            console.log(modifiedScript);
            console.log('==============================');

            // Send original + prompt + modified output to Gemini
            const result = await judgeScript(
                originalScript,
                prompt,
                modifiedScript
            );

            console.log('\n===== GEMINI JUDGEMENT =====');
            console.log(JSON.stringify(result, null, 2));
            console.log('============================');

            // Store result for final summary
            results.push({
                prompt,
                modifiedScript,
                result,
            });

            // ========================================
            // RESET FOR NEXT PROMPT
            // ========================================

            if (i < prompts.length - 1) {
                console.log('\nResetting editor for next prompt...');

                await dashboardPage.reopenVideo();

                await editorPage.expectEditorLoaded();

                console.log('Editor reset successfully');
            }
        }
        // ==========================================
        // FINAL SUMMARY
        // ==========================================

        const CONFIDENCE_THRESHOLD = 0.90;

        console.log('\n\n========================================');
        console.log('AI SCRIPT VALIDATION SUMMARY');
        console.log('========================================');

        const outputLines: string[] = [];

        outputLines.push('TRUPEER PART 3 — AI SCRIPT VALIDATION');
        outputLines.push('======================================');
        outputLines.push('');
        outputLines.push('ORIGINAL SCRIPT:');
        outputLines.push(originalScript);
        outputLines.push('');

        let ciPassed = 0;
        let totalConfidence = 0;

        results.forEach((item, index) => {
            const confidence = item.result.confidence;
            const llmPass = item.result.overallPass;

            const ciPass =
                llmPass &&
                confidence >= CONFIDENCE_THRESHOLD;

            if (ciPass) {
                ciPassed++;
            }

            totalConfidence += confidence;

            // Console output
            console.log(`${index + 1}. ${item.prompt}`);
            console.log(
                `   LLM Result: ${llmPass ? 'PASS' : 'FAIL'}`
            );
            console.log(
                `   Confidence: ${(confidence * 100).toFixed(1)}%`
            );
            console.log(
                `   CI Gate: ${ciPass ? 'PASS' : 'FAIL'}`
            );
            console.log('');

            // File output
            outputLines.push(
                `PROMPT ${index + 1}: ${item.prompt}`
            );

            outputLines.push(
                '--------------------------------------'
            );

            outputLines.push('');
            outputLines.push('AI OUTPUT:');
            outputLines.push(item.modifiedScript);
            outputLines.push('');

            outputLines.push(
                `LLM VERDICT: ${llmPass ? 'PASS' : 'FAIL'}`
            );

            outputLines.push(
                `CONFIDENCE: ${(confidence * 100).toFixed(1)}%`
            );

            outputLines.push(
                `CI GATE: ${ciPass ? 'PASS' : 'FAIL'}`
            );

            outputLines.push('');
            outputLines.push('CRITERIA:');

            outputLines.push(
                `Intent: ${item.result.intent.pass
                    ? 'PASS'
                    : 'FAIL'
                }`
            );

            outputLines.push(
                `Coherence: ${item.result.coherence.pass
                    ? 'PASS'
                    : 'FAIL'
                }`
            );

            outputLines.push(
                `Core Information: ${item.result.coreInformation.pass
                    ? 'PASS'
                    : 'FAIL'
                }`
            );

            outputLines.push(
                `Meaningful Change: ${item.result.meaningfulChange.pass
                    ? 'PASS'
                    : 'FAIL'
                }`
            );

            outputLines.push('');
            outputLines.push('');
        });

        const averageConfidence =
            totalConfidence / results.length;

        console.log('----------------------------------------');

        console.log(
            `CI Gate: ${ciPassed}/${results.length} PASS`
        );

        console.log(
            `Average Confidence: ${(averageConfidence * 100).toFixed(1)}%`
        );

        console.log('========================================\n');

        // ==========================================
        // SAVE SAMPLE OUTPUT
        // ==========================================

        outputLines.push('FINAL SUMMARY');
        outputLines.push('=============');

        outputLines.push(
            `CI Gate: ${ciPassed}/${results.length} PASS`
        );

        outputLines.push(
            `Average Confidence: ${(averageConfidence * 100).toFixed(1)}%`
        );

        const outputDir = path.join(
            process.cwd(),
            'output'
        );

        fs.mkdirSync(outputDir, {
            recursive: true,
        });

        const outputPath = path.join(
            outputDir,
            'sample-output.txt'
        );

        fs.writeFileSync(
            outputPath,
            outputLines.join('\n'),
            'utf8'
        );

        console.log(
            `Sample output saved to ${outputPath}`
        );

    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error('Validation failed:');
    console.error(error);
    process.exit(1);
});