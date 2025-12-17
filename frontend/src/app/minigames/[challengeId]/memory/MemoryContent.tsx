'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const cryptoIcons = ['🔐', '🔑', '🔒', '🛡️', '⚡', '💎', '🎯', '🔮'];

interface Card {
    id: number;
    icon: string;
    flipped: boolean;
    matched: boolean;
}

export default function MemoryContent() {
    const params = useParams();
    const challengeId = params.challengeId as string;
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [completed, setCompleted] = useState(false);
    const [keyPart, setKeyPart] = useState('');

    useEffect(() => {
        initializeGame();
    }, []);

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
                        setKeyPart('b2e9');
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
                            disabled={card.matched}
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
                    <button onClick={initializeGame} className="btn-outline flex-1">
                        Restart
                    </button>
                    {completed && (
                        <Link href={`/minigames/${challengeId}`} className="btn-primary flex-1 text-center">
                            Continue
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
