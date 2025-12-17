'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ProfilePage() {
    const router = useRouter();
    const { user, token, logout } = useAuth();
    const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'security'>('profile');

    // Settings states
    const [newUsername, setNewUsername] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Biometric state
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [biometricSupported, setBiometricSupported] = useState(false);

    useEffect(() => {
        if (!user) {
            router.push('/login');
            return;
        }
        setNewUsername(user.username);

        // Check if biometrics are supported (WebAuthn)
        if (window.PublicKeyCredential) {
            setBiometricSupported(true);
        }
    }, [user, router]);

    const handleUpdateUsername = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUsername.trim() || newUsername === user?.username) return;

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await fetch(`${API_URL}/api/auth/update-profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ username: newUsername }),
            });

            if (res.ok) {
                setMessage({ type: 'success', text: 'Username updated successfully!' });
            } else {
                const data = await res.json();
                setMessage({ type: 'error', text: data.error || 'Update failed' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error' });
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await fetch(`${API_URL}/api/auth/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            if (res.ok) {
                setMessage({ type: 'success', text: 'Password changed successfully!' });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                const data = await res.json();
                setMessage({ type: 'error', text: data.error || 'Password change failed' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error' });
        } finally {
            setLoading(false);
        }
    };

    const handleEnableBiometric = async () => {
        if (!biometricSupported) {
            setMessage({ type: 'error', text: 'Biometrics not supported on this device' });
            return;
        }

        try {
            // Request biometric registration using WebAuthn
            const credential = await navigator.credentials.create({
                publicKey: {
                    challenge: new Uint8Array(32),
                    rp: { name: 'Momentoooo', id: window.location.hostname },
                    user: {
                        id: new Uint8Array(16),
                        name: user?.username || '',
                        displayName: user?.username || '',
                    },
                    pubKeyCredParams: [
                        { type: 'public-key', alg: -7 },
                        { type: 'public-key', alg: -257 },
                    ],
                    authenticatorSelection: {
                        authenticatorAttachment: 'platform',
                        userVerification: 'required',
                    },
                    timeout: 60000,
                },
            });

            if (credential) {
                setBiometricEnabled(true);
                setMessage({ type: 'success', text: 'Biometric authentication enabled!' });
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Failed to enable biometrics' });
        }
    };

    if (!user) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-white mb-8">My Profile</h1>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-[var(--border-color)]">
                {(['profile', 'settings', 'security'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => { setActiveTab(tab); setMessage({ type: '', text: '' }); }}
                        className={`px-6 py-3 capitalize transition ${activeTab === tab
                                ? 'text-[var(--accent-gold)] border-b-2 border-[var(--accent-gold)]'
                                : 'text-[var(--text-secondary)] hover:text-white'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Message Display */}
            {message.text && (
                <div className={`mb-6 p-4 rounded-lg ${message.type === 'success'
                        ? 'bg-green-500/20 border border-green-500 text-green-400'
                        : 'bg-red-500/20 border border-red-500 text-red-400'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="card-dark">
                    <div className="flex items-center gap-6 mb-8">
                        <div className="w-24 h-24 rounded-full bg-[var(--accent-gold)] flex items-center justify-center text-4xl font-bold text-black">
                            {user.username[0].toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{user.username}</h2>
                            <p className="text-[var(--text-secondary)]">{user.email}</p>
                            {user.isAdmin && (
                                <span className="badge bg-[var(--accent-gold)] text-black mt-2">Admin</span>
                            )}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                            <p className="text-[var(--text-muted)] text-sm mb-1">Username</p>
                            <p className="text-white font-medium">{user.username}</p>
                        </div>
                        <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                            <p className="text-[var(--text-muted)] text-sm mb-1">Email</p>
                            <p className="text-white font-medium">{user.email}</p>
                        </div>
                        <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                            <p className="text-[var(--text-muted)] text-sm mb-1">Account Type</p>
                            <p className="text-white font-medium">{user.isAdmin ? 'Administrator' : 'User'}</p>
                        </div>
                        <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg">
                            <p className="text-[var(--text-muted)] text-sm mb-1">Biometric Auth</p>
                            <p className={`font-medium ${biometricEnabled ? 'text-green-400' : 'text-[var(--text-secondary)]'}`}>
                                {biometricEnabled ? 'Enabled' : 'Not Enabled'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
                <div className="card-dark">
                    <h2 className="text-xl font-bold text-white mb-6">Account Settings</h2>

                    <form onSubmit={handleUpdateUsername} className="mb-8">
                        <h3 className="text-lg font-medium text-white mb-4">Change Username</h3>
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={newUsername}
                                onChange={(e) => setNewUsername(e.target.value)}
                                className="input-dark flex-1"
                                placeholder="New username"
                                minLength={3}
                            />
                            <button
                                type="submit"
                                disabled={loading || newUsername === user.username}
                                className="btn-primary disabled:opacity-50"
                            >
                                {loading ? 'Updating...' : 'Update'}
                            </button>
                        </div>
                    </form>

                    <hr className="border-[var(--border-color)] my-6" />

                    <form onSubmit={handleChangePassword}>
                        <h3 className="text-lg font-medium text-white mb-4">Change Password</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--text-secondary)] mb-2">Current Password</label>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="input-dark"
                                    placeholder="Enter current password"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--text-secondary)] mb-2">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="input-dark"
                                    placeholder="Enter new password"
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--text-secondary)] mb-2">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="input-dark"
                                    placeholder="Confirm new password"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary disabled:opacity-50"
                            >
                                {loading ? 'Changing...' : 'Change Password'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="space-y-6">
                    <div className="card-dark">
                        <h2 className="text-xl font-bold text-white mb-6">🔐 Biometric Authentication</h2>

                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <p className="text-white font-medium">Fingerprint / Face ID</p>
                                <p className="text-[var(--text-secondary)] text-sm">
                                    Use biometrics for faster, more secure login
                                </p>
                            </div>
                            <div className={`w-14 h-8 rounded-full p-1 cursor-pointer transition ${biometricEnabled ? 'bg-green-500' : 'bg-[var(--bg-tertiary)]'
                                }`} onClick={biometricEnabled ? () => setBiometricEnabled(false) : handleEnableBiometric}>
                                <div className={`w-6 h-6 rounded-full bg-white transition-transform ${biometricEnabled ? 'translate-x-6' : 'translate-x-0'
                                    }`} />
                            </div>
                        </div>

                        {!biometricSupported && (
                            <div className="p-4 bg-yellow-500/20 border border-yellow-500 rounded-lg text-yellow-400">
                                ⚠️ Biometric authentication is not supported on this device/browser
                            </div>
                        )}

                        {biometricSupported && !biometricEnabled && (
                            <button
                                onClick={handleEnableBiometric}
                                className="btn-primary"
                            >
                                Enable Biometric Login
                            </button>
                        )}
                    </div>

                    <div className="card-dark">
                        <h2 className="text-xl font-bold text-white mb-6">🚪 Logout</h2>
                        <p className="text-[var(--text-secondary)] mb-4">
                            Sign out of your account on this device
                        </p>
                        <button
                            onClick={() => { logout(); router.push('/login'); }}
                            className="btn-outline text-red-400 border-red-400 hover:bg-red-400/10"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
