import React, { useState } from 'react';

interface Props {
    onStart: (id: string) => void;
}

export const HomeScreen: React.FC<Props> = ({ onStart }) => {
    const [id, setId] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (id.trim()) {
            onStart(id.trim());
        }
    };

    return (
        <div className="pixel-box" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h1 className="pixel-title">PIXEL QUIZ</h1>
            <div style={{ margin: '20px 0' }}>
                <img
                    src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=hero`}
                    alt="hero"
                    width="100"
                    style={{ border: '4px solid #000' }}
                />
            </div>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '10px' }}>ENTER PLAYER ID</div>
                <input
                    autoFocus
                    type="text"
                    className="pixel-input"
                    placeholder="PLAYER_1"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                />
                <button type="submit" className="pixel-btn">START GAME</button>
            </form>
        </div>
    );
};
