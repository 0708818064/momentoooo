'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface MinigameProgress {
    completed: boolean;
    keyPart?: string;
}

interface ProgressData {
    progress: Record<string, MinigameProgress>;
    allComplete: boolean;
    fullKey?: string;
    completedGames: number;
    totalGames: number;
}

const minigameConfig = {
    dice: { name: 'Dice Roll', icon: '🎲', description: 'Roll the dice to reveal key parts' },
    quiz: { name: 'Crypto Quiz', icon: '❓', description: 'Answer cryptography questions' },
    memory: { name: 'Memory Match', icon: '🧠', description: 'Match pairs to unlock secrets' },
    scramble: { name: 'Word Scramble', icon: '🔤', description: 'Unscramble the crypto terms' },
};

export default function MinigamesContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const [progressData, setProgressData] = useState<ProgressData | null>(null);
    const [loading, setLoading] = useState(true);

    const challengeId = params.challengeId as string;

    useEffect(() => {
        if (token && challengeId && challengeId !== '_') {
            fetchProgress();
        }
    }, [token, challengeId]);

    const fetchProgress = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/progress`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setProgressData(data);
            }
        } catch (error) {
            console.error('Failed to fetch progress:', error);
        } finally {
            setLoading(false);
        }
    };

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!token) {
            router.push('/login');
        }
    }, [token, router]);

    if (!token) {
        return null;
    }

    const completedCount = progressData?.completedGames || 0;
    const totalGames = progressData?.totalGames || Object.keys(minigameConfig).length;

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

                {progressData?.allComplete && progressData.fullKey && (
                    <div className="mt-4 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                        <p className="text-green-400 text-sm mb-1">🎉 All minigames complete! Full Key Revealed:</p>
                        <code className="text-2xl font-mono text-white">{progressData.fullKey}</code>
                    </div>
                )}

                {!progressData?.allComplete && completedCount > 0 && (
                    <div className="mt-4 p-4 bg-[var(--bg-tertiary)] rounded-lg">
                        <p className="text-[var(--text-muted)] text-sm mb-2">Revealed Key Parts:</p>
                        <div className="flex gap-2 flex-wrap">
                            {Object.entries(progressData?.progress || {}).map(([gameType, data]) => (
                                data.completed && data.keyPart && (
                                    <code key={gameType} className="px-3 py-1 bg-[var(--accent-gold)]/20 rounded text-[var(--accent-gold)] font-mono">
                                        {data.keyPart}
                                    </code>
                                )
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(minigameConfig).map(([gameType, config]) => {
                    const gameProgress = progressData?.progress?.[gameType];
                    const isCompleted = gameProgress?.completed || false;

                    return (
                        <Link
                            key={gameType}
                            href={`/minigames/${challengeId}/${gameType}`}
                            className={`card-dark flex items-center gap-4 transition hover:-translate-y-1 ${isCompleted ? 'border-green-500/50' : 'hover:border-[var(--accent-gold)]'
                                }`}
                        >
                            <span className="text-4xl">{config.icon}</span>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white">{config.name}</h3>
                                <p className="text-[var(--text-secondary)] text-sm">
                                    {config.description}
                                </p>
                                {isCompleted && gameProgress?.keyPart && (
                                    <code className="text-xs text-green-400 font-mono mt-1 block">
                                        Key: {gameProgress.keyPart}
                                    </code>
                                )}
                            </div>
                            {isCompleted ? (
                                <span className="badge bg-green-500 text-white">✓ Done</span>
                            ) : (
                                <span className="text-[var(--accent-gold)]">→</span>
                            )}
                        </Link>
                    );
                })}
            </div>

            <div className="mt-6">
                <Link href={`/challenges/${challengeId}`} className="text-[var(--accent-gold)] hover:underline">
                    ← Back to Challenge
                </Link>
            </div>
        </div>
    );
}

