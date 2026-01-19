export interface Question {
    id: string;
    q: string;
    options: string[];
}

export interface ScoreResult {
    success: boolean;
    score: number;
    correctCount: number;
    total: number;
}
