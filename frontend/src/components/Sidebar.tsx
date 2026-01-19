'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/challenges', label: 'Challenges', icon: '🔐' },
    { href: '/marketplace', label: 'Marketplace', icon: '🛒' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={toggleSidebar}
                className="fixed top-20 left-4 z-50 md:hidden bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg p-2 hover:border-[var(--accent-gold)] transition"
                aria-label="Toggle sidebar"
            >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] z-40 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    } md:translate-x-0`}
            >
                <div className="flex flex-col h-full p-4">
                    {/* Navigation Links */}
                    <nav className="flex-1 space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== '/' && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive
                                            ? 'bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] border border-[var(--accent-gold)]/30'
                                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-white'
                                        }`}
                                >
                                    <span className="text-xl">{item.icon}</span>
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}

                        {/* Admin Link (if admin) */}
                        {user?.isAdmin && (
                            <Link
                                href="/admin"
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${pathname.startsWith('/admin')
                                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                        : 'text-purple-400 hover:bg-purple-500/10'
                                    }`}
                            >
                                <span className="text-xl">⚙️</span>
                                <span className="font-medium">Admin</span>
                            </Link>
                        )}
                    </nav>

                    {/* User Section */}
                    <div className="border-t border-[var(--border-color)] pt-4 mt-4">
                        {user ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 px-4 py-2">
                                    <span className="w-10 h-10 rounded-full bg-[var(--accent-gold)] flex items-center justify-center text-black font-bold text-lg">
                                        {user.username[0].toUpperCase()}
                                    </span>
                                    <div>
                                        <p className="text-white font-medium">{user.username}</p>
                                        <p className="text-[var(--text-muted)] text-sm truncate max-w-[140px]">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        logout();
                                        setIsOpen(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition"
                                >
                                    <span className="text-xl">🚪</span>
                                    <span className="font-medium">Logout</span>
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Link
                                    href="/login"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border border-[var(--border-color)] text-white hover:border-[var(--accent-gold)] transition"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[var(--accent-gold)] text-black font-medium hover:opacity-90 transition"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
}
