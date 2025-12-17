'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    imagePath: string | null;
    category: string;
    seller: {
        businessName: string;
    };
}

interface RoleStatus {
    isBuyer: boolean;
    isSeller: boolean;
    easyCompleted: number;
    hardCompleted: number;
    buyerEligible: boolean;
    sellerEligible: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function MarketplacePage() {
    const { user, token } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('all');
    const [roleStatus, setRoleStatus] = useState<RoleStatus | null>(null);

    useEffect(() => {
        fetchProducts();
        if (token) {
            fetchRoleStatus();
        }
    }, [token]);

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_URL}/api/marketplace/products`);
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    };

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
        }
    };

    const categories = ['all', ...new Set(products.map(p => p.category))];
    const filteredProducts = category === 'all'
        ? products
        : products.filter(p => p.category === category);

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Join Prompt Banner */}
            {user && roleStatus && !roleStatus.isBuyer && (
                <div className="mb-6 p-4 bg-gradient-to-r from-[var(--accent-gold)]/20 to-[var(--accent-purple)]/20 border border-[var(--accent-gold)]/50 rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-white">🛒 Want to shop?</h3>
                        <p className="text-[var(--text-secondary)]">
                            {roleStatus.buyerEligible
                                ? 'You\'re eligible! Register as a buyer to start shopping.'
                                : `Complete ${3 - roleStatus.easyCompleted} more easy challenges to become a buyer.`}
                        </p>
                    </div>
                    <Link href="/marketplace/join" className="btn-primary whitespace-nowrap">
                        {roleStatus.buyerEligible ? 'Become a Buyer' : 'View Requirements'}
                    </Link>
                </div>
            )}

            {!user && (
                <div className="mb-6 p-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-white">Join the Marketplace</h3>
                        <p className="text-[var(--text-secondary)]">
                            Sign in to shop or become a seller!
                        </p>
                    </div>
                    <Link href="/login" className="btn-primary whitespace-nowrap">
                        Sign In
                    </Link>
                </div>
            )}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Marketplace</h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Shop exclusive products from verified sellers
                    </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`px-4 py-2 rounded-lg capitalize transition ${category === cat
                                ? 'bg-[var(--accent-gold)] text-black'
                                : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <div key={i} className="card-dark animate-pulse">
                            <div className="h-48 bg-[var(--bg-tertiary)] rounded-lg mb-4"></div>
                            <div className="h-5 bg-[var(--bg-tertiary)] rounded w-3/4 mb-2"></div>
                            <div className="h-4 bg-[var(--bg-tertiary)] rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="card-dark text-center py-12">
                    <span className="text-5xl mb-4 block">🛒</span>
                    <h3 className="text-xl font-bold text-white mb-2">No Products Found</h3>
                    <p className="text-[var(--text-secondary)]">
                        {products.length === 0
                            ? 'No products are available yet. Check back soon!'
                            : 'No products match your filter.'}
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <Link
                            key={product.id}
                            href={`/marketplace/${product.id}`}
                            className="card-dark group hover:border-[var(--accent-gold)] transition-all hover:-translate-y-1"
                        >
                            {/* Product Image */}
                            <div className="h-48 bg-[var(--bg-tertiary)] rounded-lg mb-4 overflow-hidden flex items-center justify-center">
                                {product.imagePath ? (
                                    <img
                                        src={`${API_URL}/uploads/${product.imagePath}`}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-5xl">📦</span>
                                )}
                            </div>

                            {/* Product Info */}
                            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-[var(--accent-gold)] transition line-clamp-1">
                                {product.name}
                            </h3>

                            <p className="text-[var(--text-muted)] text-sm mb-3">
                                by {product.seller.businessName}
                            </p>

                            <div className="flex items-center justify-between">
                                <span className="text-[var(--accent-gold)] font-bold text-lg">
                                    KES {product.price.toLocaleString()}
                                </span>
                                <span className={`text-sm ${product.stock > 5 ? 'text-green-400' :
                                    product.stock > 0 ? 'text-yellow-400' :
                                        'text-red-400'
                                    }`}>
                                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
