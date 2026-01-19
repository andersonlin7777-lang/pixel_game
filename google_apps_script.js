// Google Apps Script Code
// 1. Open your Google Sheet
// 2. Extensions > Apps Script
// 3. Paste this code into Code.gs
// 4. Deploy > New Deployment > Web App
//    - Description: Pixel Game API
//    - Execute as: Me
//    - Who has access: Anyone
// 5. Copy the Web App URL and put it in your .env file as VITE_GOOGLE_APPS_SCRIPT_URL

function doGet(e) {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const questionSheet = ss.getSheetByName("題目"); // Question Sheet Name

    if (!questionSheet) {
        return ContentService.createTextOutput(JSON.stringify({ error: "Sheet '題目' not found" })).setMimeType(ContentService.MimeType.JSON);
    }

    const data = questionSheet.getDataRange().getValues();
    // Assume Row 1 is header
    const headers = data[0];
    const rows = data.slice(1);

    // Randomly pick N questions (can be passed via query param ?count=10, default 10)
    const count = e.parameter.count ? parseInt(e.parameter.count) : 10;

    // Shuffle and slice
    const shuffled = rows.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    // Map to object
    // Headers assumption: ID, Question, A, B, C, D, Answer
    // We will NOT send the answer to the frontend to prevent cheating if possible, 
    // BUT: for simple implementation often people send answers to frontend and check there.
    // HOWEVER, the requirement says "成績計算：將作答結果傳送到 Google Apps Script 計算成績".
    // So we should just send the questions (without answer) and the ID reference.

    const questions = selected.map(row => {
        return {
            id: row[0],
            q: row[1],
            options: [row[2], row[3], row[4], row[5]]
        };
    });

    return ContentService.createTextOutput(JSON.stringify({
        success: true,
        data: questions
    })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
    try {
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        const resultSheet = ss.getSheetByName("回答"); // Answer Sheet Name
        const questionSheet = ss.getSheetByName("題目");

        if (!resultSheet || !questionSheet) {
            return ContentService.createTextOutput(JSON.stringify({ error: "Sheets not found" })).setMimeType(ContentService.MimeType.JSON);
        }

        // Parse Payload
        const params = JSON.parse(e.postData.contents);
        const userId = params.userId;
        const userAnswers = params.answers; // Expecting [{id: 1, answer: 'A'}, ...]

        if (!userId || !userAnswers) {
            return ContentService.createTextOutput(JSON.stringify({ error: "Missing parameters" })).setMimeType(ContentService.MimeType.JSON);
        }

        // Calculate Score
        const qData = questionSheet.getDataRange().getValues();
        const qHeaders = qData[0];
        const qRows = qData.slice(1);

        let score = 0;
        let correctCount = 0;

        // Create a map for quick lookup: { "1": "A", "2": "C" } (QuestionID -> Answer)
        // Assuming Column 0 is ID and Column 6 is Answer (0-indexed) based on user prompt: 題號、題目、A、B、C、D、解答
        const answerMap = {};
        qRows.forEach(row => {
            answerMap[row[0]] = row[6];
        });

        userAnswers.forEach(ans => {
            if (answerMap[ans.id] && String(answerMap[ans.id]).trim().toUpperCase() === String(ans.answer).trim().toUpperCase()) {
                score += 10; // Or whatever point system
                correctCount++;
            }
        });

        const totalQuestions = userAnswers.length;
        // const accuracy = (correctCount / totalQuestions) * 100;

        // Record to "回答" Sheet
        // Columns: ID、闖關次數、總分、最高分、第一次通關分數、花了幾次通關、最近遊玩時間
        // Note: "花了幾次通關" usually means how many tries until passing threshold. 
        // "闖關次數" is total attempts.

        const rData = resultSheet.getDataRange().getValues();
        let rowIndex = -1;

        // Check if ID exists (skip header)
        for (let i = 1; i < rData.length; i++) {
            if (String(rData[i][0]) === String(userId)) {
                rowIndex = i + 1; // 1-indexed row number
                break;
            }
        }

        const now = new Date();

        const passThreshold = params.passThreshold || 3;
        const isPass = correctCount >= passThreshold;

        if (rowIndex === -1) {
            // New User
            // ID, Attempts, TotalScore, MaxScore, FirstPassScore, AttemptsToPass, LastPlayed
            const firstPassScore = isPass ? score : "";
            const attemptsToPass = isPass ? 1 : "";

            resultSheet.appendRow([userId, 1, score, score, firstPassScore, attemptsToPass, now]);
        } else {
            // Existing User
            const rowData = rData[rowIndex - 1]; // 0-indexed in array
            let attempts = parseInt(rowData[1]) + 1;
            let totalScore = parseInt(rowData[2]) + score;
            let maxScore = Math.max(parseInt(rowData[3]), score);

            let firstPassScore = rowData[4]; // Column E
            let attemptsToPass = rowData[5]; // Column F

            // If never passed before (firstPassScore is empty) AND now passed
            if (String(firstPassScore) === "" && isPass) {
                firstPassScore = score;
                attemptsToPass = attempts;
            }

            // Update row
            const newRow = [userId, attempts, totalScore, maxScore, firstPassScore, attemptsToPass, now];
            resultSheet.getRange(rowIndex, 1, 1, 7).setValues([newRow]);
        }

        return ContentService.createTextOutput(JSON.stringify({
            success: true,
            score: score,
            correctCount: correctCount,
            total: totalQuestions
        })).setMimeType(ContentService.MimeType.JSON);

    } catch (e) {
        return ContentService.createTextOutput(JSON.stringify({
            success: false,
            error: e.toString()
        })).setMimeType(ContentService.MimeType.JSON);
    }
}
