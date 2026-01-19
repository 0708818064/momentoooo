'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function DiceContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const [rolling, setRolling] = useState(false);
    const [dice, setDice] = useState<number[]>([1, 1, 1]);
    const [result, setResult] = useState<{ success: boolean; keyPart?: string } | null>(null);
    const [alreadyCompleted, setAlreadyCompleted] = useState(false);
    const [savedKeyPart, setSavedKeyPart] = useState<string | null>(null);

    const challengeId = params.challengeId as string;

    useEffect(() => {
        if (token && challengeId) {
            checkProgress();
        }
    }, [token, challengeId]);

    const checkProgress = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/progress`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                if (data.progress?.dice?.completed) {
                    setAlreadyCompleted(true);
                    setSavedKeyPart(data.progress.dice.keyPart);
                }
            }
        } catch (error) {
            console.error('Failed to check progress:', error);
        }
    };

    const completeMinigame = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/dice/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setResult({ success: true, keyPart: data.keyPart });
                setAlreadyCompleted(true);
                setSavedKeyPart(data.keyPart);
            }
        } catch (error) {
            console.error('Failed to complete minigame:', error);
        }
    };

    const rollDice = () => {
        setRolling(true);
        setResult(null);

        const rollInterval = setInterval(() => {
            setDice([
                Math.floor(Math.random() * 6) + 1,
                Math.floor(Math.random() * 6) + 1,
                Math.floor(Math.random() * 6) + 1,
            ]);
        }, 100);

        setTimeout(() => {
            clearInterval(rollInterval);
            const finalDice = [
                Math.floor(Math.random() * 6) + 1,
                Math.floor(Math.random() * 6) + 1,
                Math.floor(Math.random() * 6) + 1,
            ];
            setDice(finalDice);
            setRolling(false);

            const sum = finalDice.reduce((a, b) => a + b, 0);
            const allSame = finalDice.every(d => d === finalDice[0]);

            if (sum >= 12 || allSame) {
                completeMinigame();
            } else {
                setResult({ success: false });
            }
        }, 1500);
    };

    const diceEmojis = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!token) {
            router.push('/login');
        }
    }, [token, router]);

    if (!token) {
        return null;
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href={`/minigames/${challengeId}`} className="hover:text-white">Minigames</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Dice Roll</span>
            </nav>

            <div className="card-dark text-center">
                <h1 className="text-2xl font-bold text-white mb-4">🎲 Dice Roll</h1>
                <p className="text-[var(--text-secondary)] mb-8">
                    Roll three dice. Get a sum of 12+ or all matching to reveal a key part!
                </p>

                {alreadyCompleted && savedKeyPart && !result && (
                    <div className="mb-6 p-4 rounded-lg bg-green-500/20 border border-green-500">
                        <p className="text-green-400 text-lg mb-2">✅ Already Completed!</p>
                        <p className="text-white">Your Key Part:</p>
                        <code className="text-2xl font-mono text-[var(--accent-gold)]">
                            {savedKeyPart}
                        </code>
                    </div>
                )}

                <div className="flex justify-center gap-4 mb-8">
                    {dice.map((d, i) => (
                        <div
                            key={i}
                            className={`text-7xl ${rolling ? 'animate-bounce' : ''}`}
                            style={{ animationDelay: `${i * 0.1}s` }}
                        >
                            {diceEmojis[d - 1]}
                        </div>
                    ))}
                </div>

                <p className="text-[var(--text-muted)] mb-6">
                    Sum: <span className="text-white font-bold text-xl">{dice.reduce((a, b) => a + b, 0)}</span>
                </p>

                {result && (
                    <div className={`mb-6 p-4 rounded-lg ${result.success
                        ? 'bg-green-500/20 border border-green-500'
                        : 'bg-red-500/20 border border-red-500'
                        }`}>
                        {result.success ? (
                            <>
                                <p className="text-green-400 text-lg mb-2">🎉 You Win!</p>
                                <p className="text-white">Key Part Revealed:</p>
                                <code className="text-2xl font-mono text-[var(--accent-gold)]">
                                    {result.keyPart}
                                </code>
                            </>
                        ) : (
                            <p className="text-red-400">Try again! Roll higher.</p>
                        )}
                    </div>
                )}

                {!alreadyCompleted && (
                    <button
                        onClick={rollDice}
                        disabled={rolling}
                        className="btn-primary text-xl px-12 py-4 disabled:opacity-50"
                    >
                        {rolling ? 'Rolling...' : 'Roll Dice'}
                    </button>
                )}

                <Link
                    href={`/minigames/${challengeId}`}
                    className="block mt-4 text-[var(--accent-gold)] hover:underline"
                >
                    ← Back to Minigames
                </Link>
            </div>
        </div>
    );
}

