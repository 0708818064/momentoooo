'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Minigame {
    type: string;
    name: string;
    icon: string;
    completed: boolean;
    keyPart?: string;
}

const minigameConfig = {
    dice: { name: 'Dice Roll', icon: '🎲', description: 'Roll the dice to reveal key parts' },
    quiz: { name: 'Crypto Quiz', icon: '❓', description: 'Answer cryptography questions' },
    memory: { name: 'Memory Match', icon: '🧠', description: 'Match pairs to unlock secrets' },
    slider: { name: 'Slider Puzzle', icon: '🧩', description: 'Solve the sliding puzzle' },
    scramble: { name: 'Word Scramble', icon: '🔤', description: 'Unscramble the crypto terms' },
};

export default function MinigamesContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const [minigames, setMinigames] = useState<Minigame[]>([]);
    const [revealedKey, setRevealedKey] = useState('');
    const [loading, setLoading] = useState(true);

    const challengeId = params.challengeId as string;

    useEffect(() => {
        if (token && challengeId && challengeId !== '_') {
            fetchMinigames();
        }
    }, [token, challengeId]);

    const fetchMinigames = async () => {
        const games = Object.entries(minigameConfig).map(([type, config]) => ({
            type,
            name: config.name,
            icon: config.icon,
            completed: false,
            keyPart: undefined,
        }));
        setMinigames(games);
        setLoading(false);
    };

    const completedCount = minigames.filter(g => g.completed).length;
    const totalGames = minigames.length;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/challenges" className="hover:text-white">Challenges</Link>
                <span className="mx-2">/</span>
                <Link href={`/challenges/${challengeId}`} className="hover:text-white">{challengeId}</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Minigames</span>
            </nav>

            <div className="card-dark mb-6">
                <h1 className="text-2xl font-bold text-white mb-2">🎮 Minigames Hub</h1>
                <p className="text-[var(--text-secondary)]">
                    Complete minigames to reveal parts of the encryption key
                </p>

                <div className="mt-4">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-[var(--text-muted)]">Progress</span>
                        <span className="text-[var(--accent-gold)]">{completedCount}/{totalGames}</span>
                    </div>
                    <div className="w-full bg-[var(--bg-tertiary)] rounded-full h-3">
                        <div
                            className="bg-[var(--accent-gold)] h-3 rounded-full transition-all"
                            style={{ width: `${(completedCount / totalGames) * 100}%` }}
                        />
                    </div>
                </div>

                {revealedKey && (
                    <div className="mt-4 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                        <p className="text-green-400 text-sm mb-1">Revealed Key Part:</p>
                        <code className="text-2xl font-mono text-white">{revealedKey}</code>
                    </div>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                {minigames.map((game) => (
                    <Link
                        key={game.type}
                        href={`/minigames/${challengeId}/${game.type}`}
                        className={`card-dark flex items-center gap-4 transition hover:-translate-y-1 ${game.completed ? 'border-green-500/50' : 'hover:border-[var(--accent-gold)]'
                            }`}
                    >
                        <span className="text-4xl">{game.icon}</span>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-white">{game.name}</h3>
                            <p className="text-[var(--text-secondary)] text-sm">
                                {minigameConfig[game.type as keyof typeof minigameConfig]?.description}
                            </p>
                        </div>
                        {game.completed ? (
                            <span className="badge badge-success">✓ Done</span>
                        ) : (
                            <span className="text-[var(--accent-gold)]">→</span>
                        )}
                    </Link>
                ))}
            </div>
        </div>
    );
}
