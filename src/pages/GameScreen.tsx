import React, { useEffect, useState } from 'react';
import type { Question } from '../types';
import { fetchQuestions } from '../services/api';

interface Props {
    userId: string;
    onFinish: (answers: { id: string, answer: string }[]) => void;
}

export const GameScreen: React.FC<Props> = ({ userId, onFinish }) => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState<{ id: string, answer: string }[]>([]);

    const [inputEnabled, setInputEnabled] = useState(false);

    useEffect(() => {
        const load = async () => {
            // Env var for count
            const count = parseInt(import.meta.env.VITE_QUESTION_COUNT || '5');
            const data = await fetchQuestions(count);
            setQuestions(data);
            setLoading(false);

            // Prevent accidental clicks from previous screen (ghost clicks)
            setTimeout(() => setInputEnabled(true), 500);
        };
        load();
    }, [userId]);

    const onOptionClick = (idx: number) => {
        if (!inputEnabled) return;

        const letters = ['A', 'B', 'C', 'D'];
        const answerChar = letters[idx];

        const newAnswers = [...answers, { id: questions[currentIndex].id, answer: answerChar }];
        setAnswers(newAnswers);

        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            onFinish(newAnswers);
        }
    };

    if (loading) return <div className="pixel-box">LOADING...</div>;
    if (questions.length === 0) return <div className="pixel-box">NO QUESTIONS FOUND.</div>;

    const currentQ = questions[currentIndex];
    // Generate a consistent boss for this question ID or index
    const bossSeed = `boss_${currentQ.id}`;

    return (
        <div style={{ width: '100%', maxWidth: '600px' }}>
            {/* Header / HUD */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="pixel-box" style={{ padding: '10px' }}>P1: {userId}</span>
                <span className="pixel-box" style={{ padding: '10px' }}>STAGE {currentIndex + 1}/{questions.length}</span>
            </div>

            {/* Main Stage */}
            <div className="pixel-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ marginBottom: '20px', position: 'relative' }}>
                    <img
                        src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${bossSeed}`}
                        alt="Boss"
                        width="120"
                        height="120"
                        style={{ border: '4px solid #000', background: '#444' }}
                    />
                    <div style={{ marginTop: '10px', textAlign: 'center', color: '#ff0055' }}>BOSS #{currentIndex + 1}</div>
                </div>

                <div style={{ fontSize: '1.2rem', lineHeight: '1.5', textAlign: 'center', minHeight: '80px', display: 'flex', alignItems: 'center' }}>
                    {currentQ.q}
                </div>
            </div>

            {/* Options */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {currentQ.options.map((opt, idx) => (
                    <button
                        key={idx}
                        className="pixel-btn"
                        onClick={() => onOptionClick(idx)}
                        style={{ fontSize: '0.9rem', minHeight: '60px' }}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};
