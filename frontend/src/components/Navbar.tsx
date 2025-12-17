'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-2xl">🔐</span>
                        <span className="text-xl font-bold text-[var(--accent-gold)]">Momentoooo</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link href="/challenges" className="text-[var(--text-secondary)] hover:text-white transition">
                            Challenges
                        </Link>
                        <Link href="/marketplace" className="text-[var(--text-secondary)] hover:text-white transition">
                            Marketplace
                        </Link>

                        {user ? (
                            <>
                                {user.isAdmin && (
                                    <Link href="/admin" className="text-[var(--accent-gold)] hover:text-white transition">
                                        Admin
                                    </Link>
                                )}
                                <div className="relative group">
                                    <button className="flex items-center gap-2 text-white">
                                        <span className="w-8 h-8 rounded-full bg-[var(--accent-gold)] flex items-center justify-center text-black font-bold">
                                            {user.username[0].toUpperCase()}
                                        </span>
                                        <span>{user.username}</span>
                                    </button>
                                    <div className="absolute right-0 mt-2 w-48 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                                        <Link href="/profile" className="block px-4 py-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]">
                                            Profile
                                        </Link>
                                        <Link href="/orders" className="block px-4 py-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]">
                                            My Orders
                                        </Link>
                                        <button
                                            onClick={logout}
                                            className="w-full text-left px-4 py-2 text-red-400 hover:bg-[var(--bg-secondary)]"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="btn-outline text-sm">
                                    Login
                                </Link>
                                <Link href="/register" className="btn-primary text-sm">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-white"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {menuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className="md:hidden py-4 border-t border-[var(--border-color)]">
                        <Link href="/challenges" className="block py-2 text-[var(--text-secondary)]">
                            Challenges
                        </Link>
                        <Link href="/marketplace" className="block py-2 text-[var(--text-secondary)]">
                            Marketplace
                        </Link>
                        {user ? (
                            <>
                                <Link href="/profile" className="block py-2 text-[var(--text-secondary)]">
                                    Profile
                                </Link>
                                <button onClick={logout} className="block py-2 text-red-400">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="block py-2 text-[var(--text-secondary)]">
                                    Login
                                </Link>
                                <Link href="/register" className="block py-2 text-[var(--accent-gold)]">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}
