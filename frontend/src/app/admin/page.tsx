'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface DashboardData {
    users: number;
    challenges: number;
    recentUsers: Array<{ id: string; username: string; createdAt: string }>;
    recentSolves: Array<{
        user: { username: string };
        challenge: { title: string; points: number };
        solvedAt: string;
    }>;
}

export default function AdminDashboardPage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.isAdmin) {
            router.push('/');
            return;
        }
        fetchDashboard();
    }, [user, token]);

    const fetchDashboard = async () => {
        try {
            const res = await fetch(`${API_URL}/api/admin/dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setData(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user?.isAdmin) return null;

    const stats = [
        { label: 'Users', value: data?.users || 0, icon: '👥', href: '/admin/users', color: 'from-blue-600 to-blue-400' },
        { label: 'Challenges', value: data?.challenges || 0, icon: '🏴', href: '/admin/challenges', color: 'from-purple-600 to-purple-400' },
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                    <p className="text-[var(--text-secondary)]">Manage users and CTF challenges</p>
                </div>
                <Link href="/admin/challenges/new" className="btn-primary">
                    + Create Challenge
                </Link>
            </div>

            {/* Stats Grid */}
            {loading ? (
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {[1, 2].map((i) => (
                        <div key={i} className="card-dark animate-pulse">
                            <div className="h-24 bg-[var(--bg-tertiary)] rounded"></div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {stats.map((stat) => (
                        <Link key={stat.label} href={stat.href} className="card-dark hover:border-[var(--accent-gold)] transition group">
                            <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-3xl`}>
                                    {stat.icon}
                                </div>
                                <div>
                                    <p className="text-4xl font-bold text-white">{stat.value}</p>
                                    <p className="text-[var(--text-secondary)] group-hover:text-[var(--accent-gold)] transition">{stat.label}</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="card-dark">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">👥 Recent Users</h2>
                        <Link href="/admin/users" className="text-[var(--accent-gold)] text-sm hover:underline">View All</Link>
                    </div>
                    {data?.recentUsers && data.recentUsers.length > 0 ? (
                        <div className="space-y-3">
                            {data.recentUsers.map((u) => (
                                <div key={u.id} className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[var(--accent-gold)] flex items-center justify-center font-bold text-black">
                                            {u.username[0].toUpperCase()}
                                        </div>
                                        <span className="text-white">{u.username}</span>
                                    </div>
                                    <span className="text-[var(--text-muted)] text-sm">
                                        {new Date(u.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[var(--text-secondary)]">No users yet</p>
                    )}
                </div>

                {/* Recent Solves */}
                <div className="card-dark">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">🏆 Recent Solves</h2>
                        <Link href="/admin/challenges" className="text-[var(--accent-gold)] text-sm hover:underline">View Challenges</Link>
                    </div>
                    {data?.recentSolves && data.recentSolves.length > 0 ? (
                        <div className="space-y-3">
                            {data.recentSolves.map((solve, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg">
                                    <div>
                                        <p className="text-white">{solve.user.username}</p>
                                        <p className="text-[var(--text-muted)] text-sm">{solve.challenge.title}</p>
                                    </div>
                                    <span className="text-[var(--accent-gold)] font-bold">+{solve.challenge.points}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[var(--text-secondary)]">No solves yet</p>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8">
                <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                <div className="grid md:grid-cols-3 gap-4">
                    <Link href="/admin/challenges/new" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">🏴</span>
                        <span className="text-white">New Challenge</span>
                    </Link>
                    <Link href="/admin/users" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">👥</span>
                        <span className="text-white">Manage Users</span>
                    </Link>
                    <Link href="/admin/challenges" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">📋</span>
                        <span className="text-white">All Challenges</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
