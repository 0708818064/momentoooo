'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface SellerDashboard {
    products: number;
    orders: number;
    revenue: number;
    pendingOrders: number;
    recentOrders: Array<{
        id: number;
        product: { name: string; price: number };
        deliveryStatus: string;
        createdAt: string;
    }>;
    topProducts: Array<{
        id: number;
        name: string;
        price: number;
        stock: number;
    }>;
}

export default function SellerDashboardPage() {
    const router = useRouter();
    const { user, token } = useAuth();
    const [data, setData] = useState<SellerDashboard | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            router.push('/login');
            return;
        }
        fetchDashboard();
    }, [user, token]);

    const fetchDashboard = async () => {
        try {
            const res = await fetch(`${API_URL}/api/marketplace/seller/dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setData(await res.json());
            } else if (res.status === 403) {
                router.push('/marketplace/join');
            }
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const stats = [
        { label: 'Products', value: data?.products || 0, icon: '📦', href: '/seller/products', color: 'from-green-600 to-green-400' },
        { label: 'Orders', value: data?.orders || 0, icon: '🛒', href: '/seller/orders', color: 'from-blue-600 to-blue-400' },
        { label: 'Revenue', value: `KES ${(data?.revenue || 0).toLocaleString()}`, icon: '💰', href: '/seller/orders', color: 'from-yellow-600 to-yellow-400' },
        { label: 'Pending', value: data?.pendingOrders || 0, icon: '⏳', href: '/seller/orders', color: 'from-orange-600 to-orange-400' },
    ];

    const statusColors: Record<string, string> = {
        pending: 'bg-yellow-500',
        processing: 'bg-blue-500',
        shipped: 'bg-purple-500',
        delivered: 'bg-green-500',
        cancelled: 'bg-red-500',
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Seller Dashboard</h1>
                    <p className="text-[var(--text-secondary)]">Manage your products and orders</p>
                </div>
                <Link href="/seller/products/new" className="btn-primary">
                    + Add Product
                </Link>
            </div>

            {/* Stats Grid */}
            {loading ? (
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="card-dark animate-pulse">
                            <div className="h-20 bg-[var(--bg-tertiary)] rounded"></div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                    {stats.map((stat) => (
                        <Link key={stat.label} href={stat.href} className="card-dark hover:border-[var(--accent-gold)] transition group">
                            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl mb-3`}>
                                {stat.icon}
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <p className="text-[var(--text-secondary)] group-hover:text-[var(--accent-gold)] transition">{stat.label}</p>
                        </Link>
                    ))}
                </div>
            )}

            {/* Recent Orders & Products */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="card-dark">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">📋 Recent Orders</h2>
                        <Link href="/seller/orders" className="text-[var(--accent-gold)] text-sm hover:underline">View All</Link>
                    </div>
                    {data?.recentOrders && data.recentOrders.length > 0 ? (
                        <div className="space-y-3">
                            {data.recentOrders.map((order) => (
                                <div key={order.id} className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg">
                                    <div>
                                        <p className="text-white">{order.product.name}</p>
                                        <p className="text-[var(--text-muted)] text-sm">
                                            KES {order.product.price.toLocaleString()}
                                        </p>
                                    </div>
                                    <span className={`badge ${statusColors[order.deliveryStatus] || 'bg-gray-500'}`}>
                                        {order.deliveryStatus}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[var(--text-secondary)]">No orders yet</p>
                    )}
                </div>

                {/* Top Products */}
                <div className="card-dark">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">📦 Your Products</h2>
                        <Link href="/seller/products" className="text-[var(--accent-gold)] text-sm hover:underline">View All</Link>
                    </div>
                    {data?.topProducts && data.topProducts.length > 0 ? (
                        <div className="space-y-3">
                            {data.topProducts.map((product) => (
                                <div key={product.id} className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg">
                                    <div>
                                        <p className="text-white">{product.name}</p>
                                        <p className="text-[var(--accent-gold)] text-sm">
                                            KES {product.price.toLocaleString()}
                                        </p>
                                    </div>
                                    <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                                        {product.stock} in stock
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <span className="text-4xl block mb-2">📦</span>
                            <p className="text-[var(--text-secondary)]">No products yet</p>
                            <Link href="/seller/products/new" className="text-[var(--accent-gold)] hover:underline text-sm">
                                Add your first product
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8">
                <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                <div className="grid md:grid-cols-4 gap-4">
                    <Link href="/seller/products/new" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">➕</span>
                        <span className="text-white">Add Product</span>
                    </Link>
                    <Link href="/seller/products" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">📦</span>
                        <span className="text-white">My Products</span>
                    </Link>
                    <Link href="/seller/orders" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">📋</span>
                        <span className="text-white">Orders</span>
                    </Link>
                    <Link href="/marketplace" className="p-4 bg-[var(--bg-tertiary)] rounded-lg hover:bg-[var(--accent-gold)]/10 transition text-center">
                        <span className="text-2xl block mb-2">🛒</span>
                        <span className="text-white">Marketplace</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
