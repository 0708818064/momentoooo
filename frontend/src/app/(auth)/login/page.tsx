'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const justRegistered = searchParams.get('registered') === 'true';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(username, password);

        if (result.success) {
            router.push('/challenges');
        } else {
            setError(result.error || 'Login failed');
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="card-dark w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <span className="text-5xl mb-4 block">🔐</span>
                    <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
                    <p className="text-[var(--text-secondary)] mt-2">
                        Sign in to continue your cryptographic journey
                    </p>
                </div>

                {justRegistered && (
                    <div className="mb-4 p-3 bg-green-500/20 border border-green-500 rounded-lg text-green-400 text-center">
                        ✓ Account created successfully! Please sign in.
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-[var(--text-secondary)] mb-2">
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="input-dark"
                            placeholder="Enter your username"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-[var(--text-secondary)] mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-dark"
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 text-center text-[var(--text-secondary)]">
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="text-[var(--accent-gold)] hover:underline">
                        Register
                    </Link>
                </div>
            </div>
        </div>
    );
}

function LoginFallback() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="card-dark w-full max-w-md animate-pulse">
                <div className="h-8 bg-[var(--bg-tertiary)] rounded w-1/2 mx-auto mb-4"></div>
                <div className="h-4 bg-[var(--bg-tertiary)] rounded w-3/4 mx-auto mb-8"></div>
                <div className="h-12 bg-[var(--bg-tertiary)] rounded mb-4"></div>
                <div className="h-12 bg-[var(--bg-tertiary)] rounded mb-4"></div>
                <div className="h-12 bg-[var(--bg-tertiary)] rounded"></div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginFallback />}>
            <LoginForm />
        </Suspense>
    );
}
