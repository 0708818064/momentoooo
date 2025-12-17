'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Challenge {
    id: string;
    type: string;
    difficulty: string;
    title: string;
    description: string;
    encryptedMessage: string;
    hints: string[];
    points: number;
    publicKey?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ChallengeContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const [challenge, setChallenge] = useState<Challenge | null>(null);
    const [loading, setLoading] = useState(true);
    const [flag, setFlag] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const [hintIndex, setHintIndex] = useState(0);
    const [showHints, setShowHints] = useState(false);

    useEffect(() => {
        if (token && params.id && params.id !== '_') {
            fetchChallenge();
        }
    }, [token, params.id]);

    const fetchChallenge = async () => {
        try {
            const res = await fetch(`${API_URL}/api/challenges/${params.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setChallenge(data);
            } else {
                router.push('/challenges');
            }
        } catch (error) {
            console.error('Failed to fetch challenge:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!flag.trim()) return;

        setSubmitting(true);
        setResult(null);

        try {
            const res = await fetch(`${API_URL}/api/challenges/${params.id}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ flag: flag.trim() }),
            });

            const data = await res.json();
            setResult(data);

            if (data.success) {
                setFlag('');
            }
        } catch (error) {
            setResult({ success: false, message: 'Submission failed' });
        } finally {
            setSubmitting(false);
        }
    };

    if (!token) {
        router.push('/login');
        return null;
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="card-dark animate-pulse">
                    <div className="h-8 bg-[var(--bg-tertiary)] rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-[var(--bg-tertiary)] rounded w-full mb-2"></div>
                    <div className="h-4 bg-[var(--bg-tertiary)] rounded w-3/4"></div>
                </div>
            </div>
        );
    }

    if (!challenge) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/challenges" className="hover:text-white">
                    Challenges
                </Link>
                <span className="mx-2">/</span>
                <span className="text-white">{challenge.title}</span>
            </nav>

            {/* Challenge Header */}
            <div className="card-dark mb-6">
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <span className={`badge ${challenge.difficulty === 'easy' ? 'bg-green-500' :
                            challenge.difficulty === 'medium' ? 'bg-yellow-500' :
                                'bg-red-500'
                            }`}>
                            {challenge.difficulty}
                        </span>
                        <span className="badge bg-[var(--accent-purple)] ml-2">
                            {challenge.type.toUpperCase()}
                        </span>
                    </div>
                    <span className="text-[var(--accent-gold)] font-bold text-xl">
                        {challenge.points} pts
                    </span>
                </div>

                <h1 className="text-2xl font-bold text-white mb-4">{challenge.title}</h1>
                <p className="text-[var(--text-secondary)]">{challenge.description}</p>
            </div>

            {/* Encrypted Message */}
            <div className="card-dark mb-6">
                <h2 className="text-lg font-bold text-white mb-4">Encrypted Message</h2>
                <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg overflow-x-auto">
                    <code className="text-green-400 break-all font-mono text-sm">
                        {challenge.encryptedMessage}
                    </code>
                </div>

                {challenge.publicKey && (
                    <div className="mt-4">
                        <h3 className="text-md font-bold text-white mb-2">Public Key</h3>
                        <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg overflow-x-auto">
                            <code className="text-blue-400 break-all font-mono text-xs">
                                {challenge.publicKey}
                            </code>
                        </div>
                    </div>
                )}
            </div>

            {/* Hints Section */}
            <div className="card-dark mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-white">Hints</h2>
                    <button
                        onClick={() => setShowHints(!showHints)}
                        className="text-[var(--accent-gold)] hover:underline"
                    >
                        {showHints ? 'Hide Hints' : `Show Hints (${challenge.hints.length})`}
                    </button>
                </div>

                {showHints && (
                    <div className="space-y-2">
                        {challenge.hints.slice(0, hintIndex + 1).map((hint, i) => (
                            <div key={i} className="bg-[var(--bg-tertiary)] p-3 rounded-lg">
                                <span className="text-[var(--accent-gold)] mr-2">💡 Hint {i + 1}:</span>
                                <span className="text-[var(--text-secondary)]">{hint}</span>
                            </div>
                        ))}
                        {hintIndex < challenge.hints.length - 1 && (
                            <button
                                onClick={() => setHintIndex(hintIndex + 1)}
                                className="text-[var(--text-muted)] hover:text-white text-sm"
                            >
                                Reveal next hint...
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Submit Flag */}
            <div className="card-dark">
                <h2 className="text-lg font-bold text-white mb-4">Submit Flag</h2>

                {result && (
                    <div className={`mb-4 p-4 rounded-lg ${result.success
                        ? 'bg-green-500/20 border border-green-500 text-green-400'
                        : 'bg-red-500/20 border border-red-500 text-red-400'
                        }`}>
                        {result.success ? '🎉 ' : '❌ '}{result.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex gap-4">
                    <input
                        type="text"
                        value={flag}
                        onChange={(e) => setFlag(e.target.value)}
                        className="input-dark flex-1"
                        placeholder="FLAG{...}"
                    />
                    <button
                        type="submit"
                        disabled={submitting || !flag.trim()}
                        className="btn-primary disabled:opacity-50"
                    >
                        {submitting ? 'Checking...' : 'Submit'}
                    </button>
                </form>
            </div>
        </div>
    );
}
