'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const cryptoTerms = ['CIPHER', 'ENCRYPT', 'DECRYPT', 'HASH', 'KEY', 'BLOCK', 'STREAM', 'PADDING'];

function shuffleWord(word: string): string {
    return word.split('').sort(() => Math.random() - 0.5).join('');
}

export default function ScrambleContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const challengeId = params.challengeId as string;

    const [currentWord, setCurrentWord] = useState('');
    const [scrambled, setScrambled] = useState('');
    const [guess, setGuess] = useState('');
    const [score, setScore] = useState(0);
    const [round, setRound] = useState(1);
    const [completed, setCompleted] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [message, setMessage] = useState('');
    const [keyPart, setKeyPart] = useState('');
    const [alreadyCompleted, setAlreadyCompleted] = useState(false);
    const [savedKeyPart, setSavedKeyPart] = useState<string | null>(null);

    const totalRounds = 5;

    // Initialize the game only once on mount
    useEffect(() => {
        nextWord();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Check progress separately
    useEffect(() => {
        if (token && challengeId && challengeId !== '_') {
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
                if (data.progress?.scramble?.completed) {
                    setAlreadyCompleted(true);
                    setSavedKeyPart(data.progress.scramble.keyPart);
                }
            }
        } catch (error) {
            console.error('Failed to check progress:', error);
        }
    };

    const completeMinigame = async () => {
        try {
            const res = await fetch(`${API_URL}/api/minigames/${challengeId}/scramble/complete`, {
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

    const nextWord = () => {
        const word = cryptoTerms[Math.floor(Math.random() * cryptoTerms.length)];
        setCurrentWord(word);
        let scrambledWord = shuffleWord(word);
        while (scrambledWord === word) {
            scrambledWord = shuffleWord(word);
        }
        setScrambled(scrambledWord);
        setGuess('');
        setShowHint(false);
        setMessage('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (guess.toUpperCase() === currentWord) {
            const newScore = score + 1;
            setScore(newScore);
            setMessage('✓ Correct!');

            setTimeout(async () => {
                if (round >= totalRounds) {
                    if (newScore >= 3) {
                        await completeMinigame();
                    }
                    setCompleted(true);
                } else {
                    setRound(r => r + 1);
                    nextWord();
                }
            }, 1000);
        } else {
            setMessage('✗ Try again!');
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

    if (completed) {
        const passed = score >= 3;
        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="card-dark text-center">
                    <span className="text-6xl block mb-4">{passed ? '🎉' : '😔'}</span>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        {passed ? 'Great Job!' : 'Keep Practicing'}
                    </h2>
                    <p className="text-[var(--text-secondary)] mb-4">
                        Score: {score}/{totalRounds}
                    </p>

                    {passed && (keyPart || savedKeyPart) && (
                        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                            <p className="text-green-400 mb-1">Key Part Revealed:</p>
                            <code className="text-2xl font-mono text-[var(--accent-gold)]">{keyPart || savedKeyPart}</code>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
                        {!passed && (
                            <button
                                onClick={() => {
                                    setRound(1);
                                    setScore(0);
                                    setCompleted(false);
                                    nextWord();
                                }}
                                className="btn-outline"
                            >
                                Play Again
                            </button>
                        )}
                        <Link href={`/minigames/${challengeId}`} className="btn-primary">
                            Continue
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href={`/minigames/${challengeId}`} className="hover:text-white">Minigames</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Word Scramble</span>
            </nav>

            <div className="card-dark text-center">
                <div className="flex justify-between text-sm mb-6">
                    <span className="text-[var(--text-muted)]">Round {round}/{totalRounds}</span>
                    <span className="text-[var(--accent-gold)]">Score: {score}</span>
                </div>

                <h2 className="text-xl font-bold text-white mb-2">Unscramble this crypto term:</h2>

                <div className="my-8">
                    <div className="flex justify-center gap-2">
                        {scrambled.split('').map((char, i) => (
                            <span
                                key={i}
                                className="w-12 h-12 bg-[var(--bg-tertiary)] rounded-lg flex items-center justify-center text-2xl font-mono text-[var(--accent-gold)]"
                            >
                                {char}
                            </span>
                        ))}
                    </div>
                </div>

                {showHint && (
                    <p className="text-[var(--text-secondary)] mb-4">
                        Hint: First letter is &quot;{currentWord[0]}&quot;
                    </p>
                )}

                {message && (
                    <p className={`mb-4 text-lg ${message.includes('Correct') ? 'text-green-400' : 'text-red-400'}`}>
                        {message}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        value={guess}
                        onChange={(e) => setGuess(e.target.value.toUpperCase())}
                        className="input-dark text-center text-2xl font-mono uppercase"
                        maxLength={currentWord.length}
                        placeholder="Type your answer"
                    />
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => setShowHint(true)}
                            disabled={showHint}
                            className="btn-outline flex-1 disabled:opacity-50"
                        >
                            Show Hint
                        </button>
                        <button type="submit" className="btn-primary flex-1">
                            Submit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

