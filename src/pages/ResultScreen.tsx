import React, { useEffect, useState } from 'react';
import { submitScore } from '../services/api';
import type { ScoreResult } from '../types';

interface Props {
    userId: string;
    answers: { id: string, answer: string }[];
    onRestart: () => void;
}

export const ResultScreen: React.FC<Props> = ({ userId, answers, onRestart }) => {
    const [result, setResult] = useState<ScoreResult | null>(null);
    const [loading, setLoading] = useState(true);

    const submitted = React.useRef(false);

    useEffect(() => {
        if (submitted.current) return;
        submitted.current = true;

        const submit = async () => {
            const res = await submitScore(userId, answers);
            setResult(res);
            setLoading(false);
        };
        submit();
    }, [userId, answers]);

    if (loading) return <div className="pixel-box">CALCULATING SCORE...</div>;
    if (!result) return <div className="pixel-box">ERROR SUBMITTING.</div>;

    const passThreshold = parseInt(import.meta.env.VITE_PASS_THRESHOLD || '3');
    const passed = result.correctCount >= passThreshold;

    return (
        <div className="pixel-box" style={{ textAlign: 'center', maxWidth: '400px' }}>
            <h1 style={{ color: passed ? '#00ff00' : '#ff0055', marginBottom: '20px' }}>
                {passed ? 'MISSION COMPLETE' : 'GAME OVER'}
            </h1>

            <div style={{ marginBottom: '30px', lineHeight: '2' }}>
                <div>PLAYER: {userId}</div>
                <div>SCORE: {result.score}</div>
                <div>ACCURACY: {result.correctCount} / {result.total}</div>
            </div>

            <img
                src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${passed ? 'win' : 'fail'}`}
                alt="status"
                width="100"
                style={{ marginBottom: '20px', border: '4px solid #000' }}
            />

            <div>
                <button className="pixel-btn" onClick={onRestart}>PLAY AGAIN</button>
            </div>
        </div>
    );
};
