'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const ctfCategories = [
    { value: 'crypto', label: 'Cryptography', icon: '🔐' },
    { value: 'web', label: 'Web', icon: '🌐' },
    { value: 'forensics', label: 'Forensics', icon: '🔍' },
    { value: 'reversing', label: 'Reversing', icon: '⚙️' },
    { value: 'pwn', label: 'Pwn', icon: '💥' },
    { value: 'misc', label: 'Misc', icon: '🎲' },
    { value: 'stego', label: 'Stego', icon: '🖼️' },
];

const encryptionTypes = [
    { value: 'none', label: 'None' },
    { value: 'caesar', label: 'Caesar' },
    { value: 'vigenere', label: 'Vigenère' },
    { value: 'aes', label: 'AES' },
    { value: 'xor', label: 'XOR' },
    { value: 'hash', label: 'SHA-256' },
];

const pointPresets: Record<string, number> = { easy: 100, medium: 250, hard: 500, insane: 1000 };

export default function CreateChallengePage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [form, setForm] = useState({
        id: '', category: 'crypto', type: 'caesar', difficulty: 'easy',
        title: '', description: '', flag: '', points: 100, hints: ['', '', ''],
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'difficulty' ? { points: pointPresets[value] } : {}),
        }));
    };

    const generateId = () => {
        const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 15);
        setForm({ ...form, id: `${form.category}_${slug}_${Date.now().toString(36)}` });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setSuccess(''); setLoading(true);

        if (!form.flag.match(/^(FLAG|momento|ctf)\{.+\}$/i)) {
            setError('Flag format: FLAG{...} or momento{...}');
            setLoading(false); return;
        }

        try {
            const res = await fetch(`${API_URL}/api/admin/challenges`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, hints: form.hints.filter(h => h.trim()) }),
            });
            if (res.ok) {
                setSuccess('Challenge created!');
                setTimeout(() => router.push('/admin/challenges'), 1500);
            } else {
                const data = await res.json();
                setError(data.error || 'Failed');
            }
        } catch { setError('Network error'); }
        finally { setLoading(false); }
    };

    if (!user?.isAdmin) { router.push('/'); return null; }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/admin" className="hover:text-white">Admin</Link>
                <span className="mx-2">/</span>
                <Link href="/admin/challenges" className="hover:text-white">Challenges</Link>
                <span className="mx-2">/</span>
                <span className="text-white">New</span>
            </nav>

            <div className="card-dark">
                <h1 className="text-2xl font-bold text-white mb-6">🏴 Create CTF Challenge</h1>

                {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400">{error}</div>}
                {success && <div className="mb-4 p-3 bg-green-500/20 border border-green-500 rounded text-green-400">{success}</div>}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Category */}
                    <div>
                        <label className="block text-white mb-2">Category</label>
                        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                            {ctfCategories.map(c => (
                                <button key={c.value} type="button"
                                    onClick={() => setForm({ ...form, category: c.value })}
                                    className={`p-2 rounded-lg border text-center ${form.category === c.value
                                        ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10'
                                        : 'border-[var(--border-color)]'}`}>
                                    <span className="text-xl">{c.icon}</span>
                                    <span className="text-xs text-white block">{c.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title & ID */}
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-[var(--text-secondary)] mb-1">Title *</label>
                            <input name="title" value={form.title} onChange={handleChange}
                                className="input-dark" placeholder="Challenge Title" required />
                        </div>
                        <div>
                            <label className="block text-sm text-[var(--text-secondary)] mb-1">ID *</label>
                            <div className="flex gap-2">
                                <input name="id" value={form.id} onChange={handleChange}
                                    className="input-dark flex-1" placeholder="challenge_id" required />
                                <button type="button" onClick={generateId}
                                    className="px-3 bg-[var(--bg-tertiary)] rounded text-[var(--text-secondary)]">Gen</button>
                            </div>
                        </div>
                    </div>

                    {/* Difficulty & Points */}
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-[var(--text-secondary)] mb-1">Difficulty</label>
                            <div className="flex gap-1">
                                {Object.keys(pointPresets).map(d => (
                                    <button key={d} type="button"
                                        onClick={() => setForm({ ...form, difficulty: d, points: pointPresets[d] })}
                                        className={`flex-1 py-2 rounded capitalize ${form.difficulty === d
                                            ? d === 'easy' ? 'bg-green-500 text-white' :
                                                d === 'medium' ? 'bg-yellow-500 text-black' :
                                                    d === 'hard' ? 'bg-red-500 text-white' : 'bg-purple-500 text-white'
                                            : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'}`}>
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-[var(--text-secondary)] mb-1">Points</label>
                            <input type="number" name="points" value={form.points} onChange={handleChange}
                                className="input-dark" min="10" max="2000" />
                        </div>
                    </div>

                    {/* Encryption (for crypto) */}
                    {form.category === 'crypto' && (
                        <div>
                            <label className="block text-sm text-[var(--text-secondary)] mb-1">Encryption</label>
                            <select name="type" value={form.type} onChange={handleChange} className="input-dark">
                                {encryptionTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                    )}

                    {/* Description */}
                    <div>
                        <label className="block text-sm text-[var(--text-secondary)] mb-1">Description</label>
                        <textarea name="description" value={form.description} onChange={handleChange}
                            className="input-dark" rows={3} placeholder="Challenge scenario..." />
                    </div>

                    {/* Flag */}
                    <div>
                        <label className="block text-sm text-[var(--text-secondary)] mb-1">🚩 Flag *</label>
                        <input name="flag" value={form.flag} onChange={handleChange}
                            className="input-dark font-mono" placeholder="FLAG{secret_flag}" required />
                        <p className="text-xs text-[var(--text-muted)] mt-1">Format: FLAG{'{...}'} or momento{'{...}'}</p>
                    </div>

                    {/* Hints */}
                    <div>
                        <label className="block text-sm text-[var(--text-secondary)] mb-1">Hints</label>
                        {form.hints.map((h, i) => (
                            <input key={i} value={h} onChange={e => {
                                const hints = [...form.hints]; hints[i] = e.target.value;
                                setForm({ ...form, hints });
                            }} className="input-dark mb-2" placeholder={`Hint ${i + 1}`} />
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-4">
                        <Link href="/admin/challenges" className="btn-outline flex-1 text-center">Cancel</Link>
                        <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
                            {loading ? 'Creating...' : '🏴 Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
