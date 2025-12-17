'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Challenge {
    id: string;
    type: string;
    difficulty: string;
    title: string;
    description: string;
    encryptedMessage: string;
    flag: string;
    keyUsed: string;
    publicKey: string | null;
    hints: string[];
    points: number;
    isActive: boolean;
    createdAt: string;
    _count: { solves: number };
}

export default function AdminChallengesListPage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
    const [showSecrets, setShowSecrets] = useState(false);

    useEffect(() => {
        if (!user?.isAdmin) {
            router.push('/');
            return;
        }
        fetchChallenges();
    }, [user, token]);

    const fetchChallenges = async () => {
        try {
            const res = await fetch(`${API_URL}/api/admin/challenges`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setChallenges(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch challenges:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleChallenge = async (id: string, isActive: boolean) => {
        try {
            const res = await fetch(`${API_URL}/api/admin/challenges/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ isActive: !isActive }),
            });
            if (res.ok) {
                fetchChallenges();
                if (selectedChallenge?.id === id) {
                    setSelectedChallenge({ ...selectedChallenge, isActive: !isActive });
                }
            }
        } catch (error) {
            console.error('Failed to toggle challenge:', error);
        }
    };

    const openDetails = (challenge: Challenge) => {
        setSelectedChallenge(challenge);
        setShowSecrets(false);
    };

    const closeDetails = () => {
        setSelectedChallenge(null);
        setShowSecrets(false);
    };

    if (!user?.isAdmin) return null;

    const diffColors: Record<string, string> = {
        easy: 'bg-green-500',
        medium: 'bg-yellow-500',
        hard: 'bg-red-500',
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/admin" className="hover:text-white">Admin</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Challenges</span>
            </nav>

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-white">Manage Challenges</h1>
                <Link href="/admin/challenges/new" className="btn-primary">
                    + Create Challenge
                </Link>
            </div>

            <div className="card-dark overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full mx-auto"></div>
                    </div>
                ) : challenges.length === 0 ? (
                    <div className="p-8 text-center">
                        <span className="text-5xl block mb-4">🔐</span>
                        <p className="text-[var(--text-secondary)]">No challenges yet. Create your first one!</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-[var(--bg-tertiary)]">
                                <tr>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Challenge</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Type</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Difficulty</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Points</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Solves</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Status</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)]">
                                {challenges.map((c) => (
                                    <tr key={c.id} className="hover:bg-[var(--bg-tertiary)] cursor-pointer" onClick={() => openDetails(c)}>
                                        <td className="px-4 py-3">
                                            <p className="text-white font-medium">{c.title}</p>
                                            <p className="text-[var(--text-muted)] text-sm">{c.id}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="badge bg-[var(--accent-purple)]">{c.type}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`badge ${diffColors[c.difficulty]}`}>{c.difficulty}</span>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--accent-gold)] font-bold">{c.points}</td>
                                        <td className="px-4 py-3 text-white">{c._count.solves}</td>
                                        <td className="px-4 py-3">
                                            <span className={`badge ${c.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                {c.isActive ? 'Active' : 'Disabled'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openDetails(c)}
                                                    className="text-sm px-3 py-1 rounded text-blue-400 hover:bg-blue-400/10"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => toggleChallenge(c.id, c.isActive)}
                                                    className={`text-sm px-3 py-1 rounded ${c.isActive
                                                        ? 'text-red-400 hover:bg-red-400/10'
                                                        : 'text-green-400 hover:bg-green-400/10'
                                                        }`}
                                                >
                                                    {c.isActive ? 'Disable' : 'Enable'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Floating Glass Panel Modal */}
            {selectedChallenge && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={closeDetails}
                >
                    <div
                        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/20 shadow-2xl animate-fade-in"
                        style={{
                            background: 'linear-gradient(135deg, rgba(30, 30, 45, 0.95) 0%, rgba(20, 20, 35, 0.98) 100%)',
                            backdropFilter: 'blur(20px)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Glass Header */}
                        <div className="sticky top-0 p-6 border-b border-white/10 bg-white/5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        <span className={`badge ${diffColors[selectedChallenge.difficulty]}`}>
                                            {selectedChallenge.difficulty}
                                        </span>
                                        <span className="badge bg-[var(--accent-purple)]">
                                            {selectedChallenge.type.toUpperCase()}
                                        </span>
                                        <span className={`badge ${selectedChallenge.isActive ? 'badge-success' : 'badge-danger'}`}>
                                            {selectedChallenge.isActive ? 'Active' : 'Disabled'}
                                        </span>
                                    </div>
                                    <h2 className="text-xl font-bold text-white">{selectedChallenge.title}</h2>
                                    <p className="text-[var(--text-muted)] text-sm">{selectedChallenge.id}</p>
                                </div>
                                <button
                                    onClick={closeDetails}
                                    className="text-white/60 hover:text-white text-2xl transition"
                                >
                                    ×
                                </button>
                            </div>
                        </div>

                        {/* Glass Body */}
                        <div className="p-6 space-y-6">
                            {/* Stats */}
                            <div className="flex gap-4">
                                <div className="flex-1 text-center p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-2xl font-bold text-[var(--accent-gold)]">{selectedChallenge.points}</p>
                                    <p className="text-[var(--text-muted)] text-sm">Points</p>
                                </div>
                                <div className="flex-1 text-center p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-2xl font-bold text-white">{selectedChallenge._count.solves}</p>
                                    <p className="text-[var(--text-muted)] text-sm">Solves</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="text-white font-semibold mb-2">📝 Description</h3>
                                <p className="text-[var(--text-secondary)]">{selectedChallenge.description || 'No description'}</p>
                            </div>

                            {/* Encrypted Message */}
                            <div>
                                <h3 className="text-white font-semibold mb-2">🔒 Encrypted Message</h3>
                                <div className="bg-black/30 p-4 rounded-lg border border-white/10 overflow-x-auto">
                                    <code className="text-green-400 break-all font-mono text-sm">
                                        {selectedChallenge.encryptedMessage}
                                    </code>
                                </div>
                            </div>

                            {/* Secret Details Toggle */}
                            <div className="border border-white/10 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => setShowSecrets(!showSecrets)}
                                    className="w-full p-4 flex items-center justify-between bg-red-500/10 hover:bg-red-500/20 transition"
                                >
                                    <span className="text-white font-semibold">🔐 Secret Details (Admin Only)</span>
                                    <span className="text-[var(--accent-gold)]">
                                        {showSecrets ? '▲ Hide' : '▼ Reveal'}
                                    </span>
                                </button>

                                {showSecrets && (
                                    <div className="p-4 space-y-4 bg-black/20">
                                        <div>
                                            <label className="block text-red-400 text-sm mb-1">🚩 Flag (Answer)</label>
                                            <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
                                                <code className="text-red-300 font-mono break-all select-all">
                                                    {selectedChallenge.flag}
                                                </code>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-yellow-400 text-sm mb-1">🔑 Encryption Key</label>
                                            <div className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-lg">
                                                <code className="text-yellow-300 font-mono break-all select-all">
                                                    {selectedChallenge.keyUsed || 'N/A'}
                                                </code>
                                            </div>
                                        </div>
                                        {selectedChallenge.publicKey && (
                                            <div>
                                                <label className="block text-blue-400 text-sm mb-1">📜 Public Key</label>
                                                <div className="bg-blue-500/10 border border-blue-500/30 p-3 rounded-lg max-h-32 overflow-y-auto">
                                                    <code className="text-blue-300 font-mono text-xs break-all">
                                                        {selectedChallenge.publicKey}
                                                    </code>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Hints */}
                            {selectedChallenge.hints && selectedChallenge.hints.length > 0 && (
                                <div>
                                    <h3 className="text-white font-semibold mb-2">💡 Hints</h3>
                                    <div className="space-y-2">
                                        {(selectedChallenge.hints as string[]).map((hint, i) => (
                                            <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10">
                                                <span className="text-[var(--accent-gold)] mr-2">#{i + 1}</span>
                                                <span className="text-[var(--text-secondary)]">{hint}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Glass Footer */}
                        <div className="sticky bottom-0 p-4 border-t border-white/10 bg-white/5 flex gap-3">
                            <button
                                onClick={closeDetails}
                                className="flex-1 px-4 py-2 rounded-lg border border-white/20 text-white hover:bg-white/10 transition"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    toggleChallenge(selectedChallenge.id, selectedChallenge.isActive);
                                }}
                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${selectedChallenge.isActive
                                        ? 'bg-red-500 hover:bg-red-600 text-white'
                                        : 'bg-green-500 hover:bg-green-600 text-white'
                                    }`}
                            >
                                {selectedChallenge.isActive ? 'Disable Challenge' : 'Enable Challenge'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
