'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Challenge {
    id: string;
    type: string;
    difficulty: string;
    title: string;
    description: string;
    points: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const difficultyColors: Record<string, string> = {
    easy: 'bg-green-500',
    medium: 'bg-yellow-500',
    hard: 'bg-red-500',
};

const typeIcons: Record<string, string> = {
    aes: '🔒',
    rsa: '🔑',
    caesar: '📜',
    vigenere: '📝',
    xor: '⊕',
    hash: '#️⃣',
    forensics: '🔍',
    steganography: '🖼️',
    reversing: '⚙️',
    pwn: '💥',
};

export default function ChallengesPage() {
    const { token } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        fetchChallenges();
    }, [token]);

    const fetchChallenges = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/challenges`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setChallenges(data);
            }
        } catch (error) {
            console.error('Failed to fetch challenges:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredChallenges = filter === 'all'
        ? challenges
        : challenges.filter(c => c.type === filter || c.difficulty === filter);

    const types = [...new Set(challenges.map(c => c.type))];

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="card-dark text-center max-w-md">
                    <span className="text-5xl mb-4 block">🔐</span>
                    <h2 className="text-xl font-bold text-white mb-4">Login Required</h2>
                    <p className="text-[var(--text-secondary)] mb-6">
                        Please sign in to view and attempt challenges
                    </p>
                    <Link href="/login" className="btn-primary">
                        Sign In
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Challenges</h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Solve cryptographic puzzles to earn points
                    </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg transition ${filter === 'all'
                                ? 'bg-[var(--accent-gold)] text-black'
                                : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilter('easy')}
                        className={`px-4 py-2 rounded-lg transition ${filter === 'easy'
                                ? 'bg-green-500 text-white'
                                : 'bg-[var(--bg-tertiary)] text-green-400 hover:bg-green-500/20'
                            }`}
                    >
                        Easy
                    </button>
                    <button
                        onClick={() => setFilter('medium')}
                        className={`px-4 py-2 rounded-lg transition ${filter === 'medium'
                                ? 'bg-yellow-500 text-black'
                                : 'bg-[var(--bg-tertiary)] text-yellow-400 hover:bg-yellow-500/20'
                            }`}
                    >
                        Medium
                    </button>
                    <button
                        onClick={() => setFilter('hard')}
                        className={`px-4 py-2 rounded-lg transition ${filter === 'hard'
                                ? 'bg-red-500 text-white'
                                : 'bg-[var(--bg-tertiary)] text-red-400 hover:bg-red-500/20'
                            }`}
                    >
                        Hard
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="card-dark animate-pulse">
                            <div className="h-6 bg-[var(--bg-tertiary)] rounded w-3/4 mb-4"></div>
                            <div className="h-4 bg-[var(--bg-tertiary)] rounded w-full mb-2"></div>
                            <div className="h-4 bg-[var(--bg-tertiary)] rounded w-2/3"></div>
                        </div>
                    ))}
                </div>
            ) : filteredChallenges.length === 0 ? (
                <div className="card-dark text-center py-12">
                    <span className="text-5xl mb-4 block">🔍</span>
                    <h3 className="text-xl font-bold text-white mb-2">No Challenges Found</h3>
                    <p className="text-[var(--text-secondary)]">
                        {challenges.length === 0
                            ? 'No challenges are available yet. Check back soon!'
                            : 'No challenges match your filter.'}
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredChallenges.map((challenge) => (
                        <Link
                            key={challenge.id}
                            href={`/challenges/${challenge.id}`}
                            className="card-dark group hover:border-[var(--accent-gold)] transition-all hover:-translate-y-1"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <span className="text-3xl">
                                    {typeIcons[challenge.type] || '🔐'}
                                </span>
                                <span className={`badge ${difficultyColors[challenge.difficulty]}`}>
                                    {challenge.difficulty}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[var(--accent-gold)] transition">
                                {challenge.title}
                            </h3>

                            <p className="text-[var(--text-secondary)] text-sm mb-4 line-clamp-2">
                                {challenge.description}
                            </p>

                            <div className="flex items-center justify-between">
                                <span className="text-[var(--text-muted)] text-sm uppercase">
                                    {challenge.type}
                                </span>
                                <span className="text-[var(--accent-gold)] font-bold">
                                    {challenge.points} pts
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
