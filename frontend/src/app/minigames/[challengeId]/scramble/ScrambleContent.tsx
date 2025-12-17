'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const cryptoTerms = ['CIPHER', 'ENCRYPT', 'DECRYPT', 'HASH', 'KEY', 'BLOCK', 'STREAM', 'PADDING'];

function shuffleWord(word: string): string {
    return word.split('').sort(() => Math.random() - 0.5).join('');
}

export default function ScrambleContent() {
    const params = useParams();
    const challengeId = params.challengeId as string;
    const [currentWord, setCurrentWord] = useState('');
    const [scrambled, setScrambled] = useState('');
    const [guess, setGuess] = useState('');
    const [score, setScore] = useState(0);
    const [round, setRound] = useState(1);
    const [completed, setCompleted] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [message, setMessage] = useState('');

    const totalRounds = 5;

    useEffect(() => {
        nextWord();
    }, []);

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (guess.toUpperCase() === currentWord) {
            setScore(s => s + 1);
            setMessage('✓ Correct!');

            setTimeout(() => {
                if (round >= totalRounds) {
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

                    {passed && (
                        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                            <p className="text-green-400 mb-1">Key Part Revealed:</p>
                            <code className="text-2xl font-mono text-[var(--accent-gold)]">e5f2</code>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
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
