'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function HomePage() {
  const router = useRouter();
  const { setUser, setToken } = useAuth();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/auth/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        router.push('/admin');
      } else {
        setAdminError(data.error || 'Invalid credentials');
      }
    } catch (error) {
      setAdminError('Connection error');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Admin Login Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowAdminModal(false)}>
          <div className="card-dark max-w-md w-full animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">🔐 Admin Login</h2>
              <button onClick={() => setShowAdminModal(false)} className="text-[var(--text-secondary)] hover:text-white text-2xl">×</button>
            </div>

            {adminError && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-center">
                {adminError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-2">Admin Username</label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="input-dark"
                  placeholder="Enter admin username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-2">Admin Password</label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="input-dark"
                  placeholder="Enter admin password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={adminLoading}
                className="btn-primary w-full disabled:opacity-50"
              >
                {adminLoading ? 'Logging in...' : 'Access Admin Panel'}
              </button>
            </form>

            <p className="text-[var(--text-muted)] text-sm text-center mt-4">
              For authorized administrators only
            </p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-block mb-4 px-4 py-2 bg-[var(--accent-gold)]/20 border border-[var(--accent-gold)] rounded-full">
            <span className="text-[var(--accent-gold)]">🔥 Master Cryptography</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Unlock the Secrets of
            <span className="text-[var(--accent-gold)] block">Cryptography</span>
          </h1>

          <p className="text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-8">
            Solve challenging puzzles, break ciphers, and earn rewards
            while building real-world security skills.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/challenges" className="btn-primary text-lg px-8 py-4">
              Start Challenges
            </Link>
            <Link href="/register" className="btn-outline text-lg px-8 py-4">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            What You'll Master
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-dark text-center">
              <div className="text-4xl mb-4">🔐</div>
              <h3 className="text-xl font-bold text-white mb-2">Encryption</h3>
              <p className="text-[var(--text-secondary)]">
                Learn AES, RSA, and classical ciphers through hands-on challenges
              </p>
            </div>

            <div className="card-dark text-center">
              <div className="text-4xl mb-4">🎮</div>
              <h3 className="text-xl font-bold text-white mb-2">Minigames</h3>
              <p className="text-[var(--text-secondary)]">
                Complete fun minigames to unlock encryption keys
              </p>
            </div>

            <div className="card-dark text-center">
              <div className="text-4xl mb-4">🛒</div>
              <h3 className="text-xl font-bold text-white mb-2">Marketplace</h3>
              <p className="text-[var(--text-secondary)]">
                Earn rewards and trade in the crypto marketplace
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Challenge Types */}
      <section className="py-20 px-4 bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Challenge Types
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'AES', icon: '🔒', color: 'purple' },
              { name: 'RSA', icon: '🔑', color: 'blue' },
              { name: 'Caesar', icon: '📜', color: 'green' },
              { name: 'Vigenere', icon: '📝', color: 'yellow' },
              { name: 'XOR', icon: '⊕', color: 'red' },
              { name: 'Hash', icon: '#️⃣', color: 'orange' },
              { name: 'Forensics', icon: '🔍', color: 'cyan' },
              { name: 'Steganography', icon: '🖼️', color: 'pink' },
            ].map((type) => (
              <div key={type.name} className="card-dark flex items-center gap-4 hover:scale-105 transition-transform cursor-pointer">
                <span className="text-3xl">{type.icon}</span>
                <span className="text-white font-medium">{type.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Begin?
          </h2>
          <p className="text-xl text-[var(--text-secondary)] mb-8">
            Join thousands of users mastering cryptography
          </p>
          <Link href="/register" className="btn-primary text-lg px-12 py-4 glow-gold">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Admin Access Button (subtle, bottom corner) */}
      <button
        onClick={() => setShowAdminModal(true)}
        className="fixed bottom-4 right-4 p-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-full hover:border-[var(--accent-gold)] transition opacity-30 hover:opacity-100"
        title="Admin Login"
      >
        <span className="text-lg">⚙️</span>
      </button>
    </div>
  );
}
