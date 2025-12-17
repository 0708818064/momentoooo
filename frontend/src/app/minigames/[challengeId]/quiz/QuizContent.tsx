'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const questions = [
    {
        question: 'What does AES stand for?',
        options: ['Advanced Encryption Standard', 'American Encryption System', 'Automated Encryption Service', 'Applied Encryption Software'],
        answer: 0,
    },
    {
        question: 'What type of cipher is RSA?',
        options: ['Symmetric', 'Asymmetric', 'Hash Function', 'Stream Cipher'],
        answer: 1,
    },
    {
        question: 'What is the shift value for ROT13?',
        options: ['3', '7', '13', '26'],
        answer: 2,
    },
    {
        question: 'Which hash function produces a 256-bit output?',
        options: ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'],
        answer: 2,
    },
    {
        question: 'What is XOR commonly used for in cryptography?',
        options: ['Key generation', 'Stream ciphers', 'Digital signatures', 'Hash functions'],
        answer: 1,
    },
];

export default function QuizContent() {
    const params = useParams();
    const challengeId = params.challengeId as string;
    const [currentQ, setCurrentQ] = useState(0);
    const [score, setScore] = useState(0);
    const [selected, setSelected] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [keyPart, setKeyPart] = useState('');

    const handleAnswer = (index: number) => {
        if (showResult) return;

        setSelected(index);
        setShowResult(true);

        if (index === questions[currentQ].answer) {
            setScore(s => s + 1);
        }

        setTimeout(() => {
            if (currentQ < questions.length - 1) {
                setCurrentQ(q => q + 1);
                setSelected(null);
                setShowResult(false);
            } else {
                setCompleted(true);
                if (score >= 3) {
                    setKeyPart('c4d1');
                }
            }
        }, 1500);
    };

    const progress = ((currentQ + 1) / questions.length) * 100;

    if (completed) {
        const passed = score >= 3;
        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="card-dark text-center">
                    <span className="text-6xl block mb-4">{passed ? '🎉' : '😔'}</span>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        {passed ? 'Quiz Passed!' : 'Try Again'}
                    </h2>
                    <p className="text-[var(--text-secondary)] mb-4">
                        Score: {score}/{questions.length}
                    </p>

                    {passed && keyPart && (
                        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                            <p className="text-green-400 mb-1">Key Part Revealed:</p>
                            <code className="text-2xl font-mono text-[var(--accent-gold)]">{keyPart}</code>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => {
                                setCurrentQ(0);
                                setScore(0);
                                setSelected(null);
                                setShowResult(false);
                                setCompleted(false);
                            }}
                            className="btn-outline"
                        >
                            Try Again
                        </button>
                        <Link href={`/minigames/${challengeId}`} className="btn-primary">
                            Continue
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const q = questions[currentQ];

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href={`/minigames/${challengeId}`} className="hover:text-white">Minigames</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Crypto Quiz</span>
            </nav>

            <div className="card-dark">
                <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-[var(--text-muted)]">Question {currentQ + 1}/{questions.length}</span>
                        <span className="text-[var(--accent-gold)]">Score: {score}</span>
                    </div>
                    <div className="w-full bg-[var(--bg-tertiary)] rounded-full h-2">
                        <div
                            className="bg-[var(--accent-gold)] h-2 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <h2 className="text-xl font-bold text-white mb-6">{q.question}</h2>

                <div className="space-y-3">
                    {q.options.map((option, i) => (
                        <button
                            key={i}
                            onClick={() => handleAnswer(i)}
                            disabled={showResult}
                            className={`w-full p-4 rounded-lg text-left transition ${showResult
                                ? i === q.answer
                                    ? 'bg-green-500/20 border border-green-500 text-green-400'
                                    : selected === i
                                        ? 'bg-red-500/20 border border-red-500 text-red-400'
                                        : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
                                : selected === i
                                    ? 'bg-[var(--accent-gold)]/20 border border-[var(--accent-gold)]'
                                    : 'bg-[var(--bg-tertiary)] hover:bg-[var(--border-color)] text-white'
                                }`}
                        >
                            <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
                            {option}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
