'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const cryptoIcons = ['🔐', '🔑', '🔒', '🛡️', '⚡', '💎', '🎯', '🔮'];

interface Card {
    id: number;
    icon: string;
    flipped: boolean;
    matched: boolean;
}

export default function MemoryContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const challengeId = params.challengeId as string;

    const [cards, setCards] = useState<Card[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [completed, setCompleted] = useState(false);
    const [keyPart, setKeyPart] = useState('');
    const [alreadyCompleted, setAlreadyCompleted] = useState(false);
    const [savedKeyPart, setSavedKeyPart] = useState<string | null>(null);

    useEffect(() => {
        if (token && challengeId) {
            checkProgress();
        }
        initializeGame();
    }, [token, challengeId]);

    const checkProgress = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/progress`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                if (data.progress?.memory?.completed) {
                    setAlreadyCompleted(true);
                    setSavedKeyPart(data.progress.memory.keyPart);
                }
            }
        } catch (error) {
            console.error('Failed to check progress:', error);
        }
    };

    const completeMinigame = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/memory/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setKeyPart(data.keyPart);
                setAlreadyCompleted(true);
                setSavedKeyPart(data.keyPart);
            }
        } catch (error) {
            console.error('Failed to complete minigame:', error);
        }
    };

    const initializeGame = () => {
        const shuffledIcons = [...cryptoIcons, ...cryptoIcons]
            .sort(() => Math.random() - 0.5);

        setCards(
            shuffledIcons.map((icon, index) => ({
                id: index,
                icon,
                flipped: false,
                matched: false,
            }))
        );
        setFlippedCards([]);
        setMoves(0);
        setCompleted(false);
    };

    const handleCardClick = (cardId: number) => {
        if (flippedCards.length === 2) return;
        if (cards[cardId].flipped || cards[cardId].matched) return;

        const newCards = [...cards];
        newCards[cardId].flipped = true;
        setCards(newCards);

        const newFlipped = [...flippedCards, cardId];
        setFlippedCards(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(m => m + 1);

            const [first, second] = newFlipped;
            if (cards[first].icon === cards[second].icon) {
                setTimeout(() => {
                    const matchedCards = [...cards];
                    matchedCards[first].matched = true;
                    matchedCards[second].matched = true;
                    setCards(matchedCards);
                    setFlippedCards([]);

                    if (matchedCards.every(c => c.matched)) {
                        setCompleted(true);
                        completeMinigame();
                    }
                }, 500);
            } else {
                setTimeout(() => {
                    const resetCards = [...cards];
                    resetCards[first].flipped = false;
                    resetCards[second].flipped = false;
                    setCards(resetCards);
                    setFlippedCards([]);
                }, 1000);
            }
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

    if (alreadyCompleted && !completed) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="card-dark text-center">
                    <span className="text-6xl block mb-4">✅</span>
                    <h2 className="text-2xl font-bold text-white mb-2">Already Completed!</h2>
                    <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                        <p className="text-green-400 mb-1">Your Key Part:</p>
                        <code className="text-2xl font-mono text-[var(--accent-gold)]">{savedKeyPart}</code>
                    </div>
                    <Link href={`/minigames/${challengeId}`} className="btn-primary">
                        Back to Minigames
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href={`/minigames/${challengeId}`} className="hover:text-white">Minigames</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Memory Match</span>
            </nav>

            <div className="card-dark">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-white">🧠 Memory Match</h1>
                    <span className="text-[var(--text-secondary)]">Moves: {moves}</span>
                </div>

                {completed && (
                    <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-center">
                        <p className="text-green-400 text-lg mb-2">🎉 Completed in {moves} moves!</p>
                        <p className="text-white">Key Part Revealed:</p>
                        <code className="text-2xl font-mono text-[var(--accent-gold)]">{keyPart}</code>
                    </div>
                )}

                <div className="grid grid-cols-4 gap-3">
                    {cards.map((card) => (
                        <button
                            key={card.id}
                            onClick={() => handleCardClick(card.id)}
                            disabled={card.matched || alreadyCompleted}
                            className={`aspect-square rounded-lg text-4xl flex items-center justify-center transition-all transform ${card.flipped || card.matched
                                ? 'bg-[var(--accent-gold)]/20 rotate-0'
                                : 'bg-[var(--bg-tertiary)] hover:bg-[var(--border-color)]'
                                } ${card.matched ? 'opacity-50' : ''}`}
                        >
                            {card.flipped || card.matched ? card.icon : '❓'}
                        </button>
                    ))}
                </div>

                <div className="mt-6 flex gap-4">
                    {!alreadyCompleted && (
                        <button onClick={initializeGame} className="btn-outline flex-1">
                            Restart
                        </button>
                    )}
                    <Link href={`/minigames/${challengeId}`} className="btn-primary flex-1 text-center">
                        {completed ? 'Continue' : 'Back'}
                    </Link>
                </div>
            </div>
        </div>
    );
}

