'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface User {
    id: string;
    username: string;
    email: string;
    isAdmin: boolean;
    isActive: boolean;
    createdAt: string;
    buyer: { id: string } | null;
    seller: { id: string } | null;
    _count: { challengeSolves: number };
}

export default function AdminUsersPage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user?.isAdmin) {
            router.push('/');
            return;
        }
        fetchUsers();
    }, [user, token]);

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${API_URL}/api/admin/users`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setUsers(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateUser = async (id: string, data: { isAdmin?: boolean; isActive?: boolean }) => {
        try {
            const res = await fetch(`${API_URL}/api/admin/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                fetchUsers();
            }
        } catch (error) {
            console.error('Failed to update user:', error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    if (!user?.isAdmin) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/admin" className="hover:text-white">Admin</Link>
                <span className="mx-2">/</span>
                <span className="text-white">Users</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <h1 className="text-3xl font-bold text-white">Manage Users</h1>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input-dark max-w-xs"
                    placeholder="Search users..."
                />
            </div>

            <div className="card-dark overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full mx-auto"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-[var(--bg-tertiary)]">
                                <tr>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">User</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Roles</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Solves</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Joined</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Status</th>
                                    <th className="px-4 py-3 text-left text-[var(--text-secondary)] text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)]">
                                {filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-[var(--bg-tertiary)]">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-[var(--accent-gold)] flex items-center justify-center font-bold text-black">
                                                    {u.username[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium">{u.username}</p>
                                                    <p className="text-[var(--text-muted)] text-sm">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {u.isAdmin && <span className="badge bg-[var(--accent-gold)] text-black">Admin</span>}
                                                {u.buyer && <span className="badge bg-blue-500">Buyer</span>}
                                                {u.seller && <span className="badge bg-purple-500">Seller</span>}
                                                {!u.isAdmin && !u.buyer && !u.seller && (
                                                    <span className="badge bg-[var(--bg-tertiary)]">User</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-white">{u._count.challengeSolves}</td>
                                        <td className="px-4 py-3 text-[var(--text-secondary)]">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                {u.isActive ? 'Active' : 'Banned'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => updateUser(u.id, { isAdmin: !u.isAdmin })}
                                                    className={`text-sm px-3 py-1 rounded ${u.isAdmin
                                                            ? 'text-yellow-400 hover:bg-yellow-400/10'
                                                            : 'text-blue-400 hover:bg-blue-400/10'
                                                        }`}
                                                    disabled={u.id === user?.id}
                                                >
                                                    {u.isAdmin ? 'Remove Admin' : 'Make Admin'}
                                                </button>
                                                <button
                                                    onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                                                    className={`text-sm px-3 py-1 rounded ${u.isActive
                                                            ? 'text-red-400 hover:bg-red-400/10'
                                                            : 'text-green-400 hover:bg-green-400/10'
                                                        }`}
                                                    disabled={u.id === user?.id}
                                                >
                                                    {u.isActive ? 'Ban' : 'Unban'}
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
        </div>
    );
}
