'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface RoleStatus {
    isBuyer: boolean;
    isSeller: boolean;
    easyCompleted: number;
    hardCompleted: number;
    buyerEligible: boolean;
    sellerEligible: boolean;
}

export default function MarketplaceJoinPage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [roleStatus, setRoleStatus] = useState<RoleStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (!user) {
            router.push('/login');
            return;
        }
        fetchRoleStatus();
    }, [user, token]);

    const fetchRoleStatus = async () => {
        try {
            const res = await fetch(`${API_URL}/api/marketplace/role-status`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setRoleStatus(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch role status:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (role: 'buyer' | 'seller' | 'enthusiast') => {
        setRegistering(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await fetch(`${API_URL}/api/marketplace/register-role`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ role }),
            });

            const data = await res.json();

            if (res.ok) {
                setMessage({ type: 'success', text: data.message });
                setTimeout(() => {
                    router.push(role === 'enthusiast' ? '/challenges' : '/marketplace');
                }, 1500);
            } else {
                setMessage({ type: 'error', text: data.error });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Registration failed' });
        } finally {
            setRegistering(false);
        }
    };

    if (!user) return null;

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="card-dark text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-[var(--text-secondary)] mt-4">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-white mb-4">Join the Marketplace</h1>
                <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
                    Choose your role in the Momentoooo ecosystem. Complete challenges to unlock marketplace access!
                </p>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`mb-6 p-4 rounded-lg text-center ${message.type === 'success'
                        ? 'bg-green-500/20 border border-green-500 text-green-400'
                        : 'bg-red-500/20 border border-red-500 text-red-400'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Challenge Progress */}
            <div className="card-dark mb-8">
                <h2 className="text-xl font-bold text-white mb-4">📊 Your Challenge Progress</h2>
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-green-400 font-medium">Easy Challenges</span>
                            <span className="text-white font-bold">{roleStatus?.easyCompleted || 0}/3</span>
                        </div>
                        <div className="w-full bg-[var(--bg-primary)] rounded-full h-2">
                            <div
                                className="bg-green-500 h-2 rounded-full transition-all"
                                style={{ width: `${Math.min(((roleStatus?.easyCompleted || 0) / 3) * 100, 100)}%` }}
                            />
                        </div>
                        <p className="text-[var(--text-muted)] text-sm mt-2">Required for Buyer role</p>
                    </div>
                    <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-red-400 font-medium">Hard Challenges</span>
                            <span className="text-white font-bold">{roleStatus?.hardCompleted || 0}/3</span>
                        </div>
                        <div className="w-full bg-[var(--bg-primary)] rounded-full h-2">
                            <div
                                className="bg-red-500 h-2 rounded-full transition-all"
                                style={{ width: `${Math.min(((roleStatus?.hardCompleted || 0) / 3) * 100, 100)}%` }}
                            />
                        </div>
                        <p className="text-[var(--text-muted)] text-sm mt-2">Required for Seller role</p>
                    </div>
                </div>
                <Link href="/challenges" className="text-[var(--accent-gold)] hover:underline mt-4 inline-block">
                    → Complete more challenges
                </Link>
            </div>

            {/* Role Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                {/* Buyer Card */}
                <div className={`card-dark border-2 transition ${roleStatus?.isBuyer ? 'border-green-500' :
                        roleStatus?.buyerEligible ? 'border-[var(--accent-gold)]' : 'border-[var(--border-color)]'
                    }`}>
                    <div className="text-center mb-6">
                        <span className="text-5xl block mb-4">🛒</span>
                        <h3 className="text-xl font-bold text-white">Buyer</h3>
                        <p className="text-[var(--text-secondary)] text-sm mt-2">
                            Purchase products from verified sellers
                        </p>
                    </div>

                    <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg mb-6">
                        <p className="text-[var(--text-muted)] text-sm mb-2">Requirement:</p>
                        <p className={`font-medium ${roleStatus?.buyerEligible ? 'text-green-400' : 'text-yellow-400'}`}>
                            Complete 3 Easy Challenges
                        </p>
                        <p className="text-white mt-1">{roleStatus?.easyCompleted || 0}/3 completed</p>
                    </div>

                    {roleStatus?.isBuyer ? (
                        <div className="text-center text-green-400 font-medium">
                            ✓ Already Registered
                        </div>
                    ) : roleStatus?.buyerEligible ? (
                        <button
                            onClick={() => handleRegister('buyer')}
                            disabled={registering}
                            className="btn-primary w-full disabled:opacity-50"
                        >
                            {registering ? 'Registering...' : 'Register as Buyer'}
                        </button>
                    ) : (
                        <button disabled className="btn-outline w-full opacity-50 cursor-not-allowed">
                            Complete Challenges First
                        </button>
                    )}
                </div>

                {/* Seller Card */}
                <div className={`card-dark border-2 transition ${roleStatus?.isSeller ? 'border-green-500' :
                        roleStatus?.sellerEligible ? 'border-[var(--accent-gold)]' : 'border-[var(--border-color)]'
                    }`}>
                    <div className="text-center mb-6">
                        <span className="text-5xl block mb-4">🏪</span>
                        <h3 className="text-xl font-bold text-white">Seller</h3>
                        <p className="text-[var(--text-secondary)] text-sm mt-2">
                            List and sell your products
                        </p>
                    </div>

                    <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg mb-6">
                        <p className="text-[var(--text-muted)] text-sm mb-2">Requirement:</p>
                        <p className={`font-medium ${roleStatus?.sellerEligible ? 'text-green-400' : 'text-red-400'}`}>
                            Complete 3 Hard Challenges
                        </p>
                        <p className="text-white mt-1">{roleStatus?.hardCompleted || 0}/3 completed</p>
                    </div>

                    {roleStatus?.isSeller ? (
                        <div className="text-center text-green-400 font-medium">
                            ✓ Already Registered
                        </div>
                    ) : roleStatus?.sellerEligible ? (
                        <button
                            onClick={() => handleRegister('seller')}
                            disabled={registering}
                            className="btn-primary w-full disabled:opacity-50"
                        >
                            {registering ? 'Registering...' : 'Register as Seller'}
                        </button>
                    ) : (
                        <button disabled className="btn-outline w-full opacity-50 cursor-not-allowed">
                            Complete Challenges First
                        </button>
                    )}
                </div>

                {/* Enthusiast Card */}
                <div className="card-dark border-2 border-[var(--accent-purple)]">
                    <div className="text-center mb-6">
                        <span className="text-5xl block mb-4">🎮</span>
                        <h3 className="text-xl font-bold text-white">Enthusiast</h3>
                        <p className="text-[var(--text-secondary)] text-sm mt-2">
                            Focus on solving challenges only
                        </p>
                    </div>

                    <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg mb-6">
                        <p className="text-[var(--text-muted)] text-sm mb-2">Requirement:</p>
                        <p className="font-medium text-green-400">None - Free to join!</p>
                        <p className="text-[var(--text-muted)] text-sm mt-1">No marketplace access</p>
                    </div>

                    <button
                        onClick={() => handleRegister('enthusiast')}
                        disabled={registering}
                        className="btn-outline w-full border-[var(--accent-purple)] text-[var(--accent-purple)] hover:bg-[var(--accent-purple)]/10"
                    >
                        {registering ? 'Registering...' : 'Continue as Enthusiast'}
                    </button>
                </div>
            </div>

            {/* Info Box */}
            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <p className="text-blue-400 text-sm">
                    💡 <strong>Tip:</strong> You can register as both Buyer and Seller once you meet both requirements!
                </p>
            </div>
        </div>
    );
}
