import type { Question, ScoreResult } from '../types';

const API_URL = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;

if (!API_URL) {
    console.warn("VITE_GOOGLE_APPS_SCRIPT_URL is not set in .env");
}

export const fetchQuestions = async (count: number = 5): Promise<Question[]> => {
    try {
        // GAS doGet usually requires no-cors or simple GET. 
        // Since we are expecting JSON, we might need to handle CORS if not set to 'Anyone' or use jsonp if strictly blocked,
        // but usually 'Anyone' access allows simple GET.
        // However, redirects in GAS can be tricky with axios. fetch is often safer for following redirects.

        // Using fetch to handle redirects better than default axios sometimes with GAS
        const response = await fetch(`${API_URL}?count=${count}`);
        const json = await response.json();
        return json.data || [];
    } catch (error) {
        console.error("Failed to fetch questions", error);
        // Return mock data if failed (for dev/demo)
        return [
            { id: '1', q: 'Mock Q1: What is 1+1?', options: ['1', '2', '3', '4'] },
            { id: '2', q: 'Mock Q2: Pixel Art is?', options: ['Retro', 'Modern', 'Bad', 'Round'] }
        ];
    }
};

export const submitScore = async (userId: string, answers: { id: string, answer: string }[]): Promise<ScoreResult> => {
    try {
        // GAS doPost requires sending data as stringified body usually or form data.
        // `no-cors` mode in fetch won't return data, so we hope GAS is deploying as Web App with proper access.
        // There is a known issue with GAS doPost CORS. 
        // Often we use `application/x-www-form-urlencoded` or `text/plain` to bypass preflight.

        const passThreshold = parseInt(import.meta.env.VITE_PASS_THRESHOLD || '3');

        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({ userId, answers, passThreshold }),
            headers: {
                "Content-Type": "text/plain;charset=utf-8",
            },
        });
        const json = await response.json();
        return json;
    } catch (error) {
        console.error("Failed to submit score", error);
        // Fallback: Calculate score locally for Mock Questions
        // Mock Q1 (id:1) Answer: B (2) -> The mock questions in fetchQuestions are id:1, id:2.
        // Wait, current mock questions: 
        // { id: '1', q: 'Mock Q1: What is 1+1?', options: ['1', '2', '3', '4'] } -> Answer is 2 (Index 1 -> B)
        // { id: '2', q: 'Mock Q2: Pixel Art is?', options: ['Retro', 'Modern', 'Bad', 'Round'] } -> Answer is Retro (Index 0 -> A)

        let localScore = 0;
        let localCorrect = 0;

        answers.forEach(a => {
            // Check Q1 (Answer B)
            if (a.id === '1' && a.answer === 'B') {
                localScore += 10;
                localCorrect++;
            }
            // Check Q2 (Answer A)
            if (a.id === '2' && a.answer === 'A') {
                localScore += 10;
                localCorrect++;
            }
        });

        return {
            success: true,
            score: localScore,
            correctCount: localCorrect,
            total: answers.length
        };
    }
};
