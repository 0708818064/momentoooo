'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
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

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ProductContent() {
    const params = useParams();
    const router = useRouter();
    const { token } = useAuth();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (params.id && params.id !== '_') {
            fetchProduct();
        }
    }, [params.id]);

    const fetchProduct = async () => {
        try {
            const res = await fetch(`${API_URL}/api/marketplace/products`);
            if (res.ok) {
                const data = await res.json();
                const found = data.find((p: Product) => p.id === parseInt(params.id as string));
                setProduct(found || null);
            }
        } catch (error) {
            console.error('Failed to fetch product:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!phoneNumber || phoneNumber.length < 9) {
            setError('Please enter a valid phone number');
            return;
        }

        setBuying(true);

        try {
            const res = await fetch(`${API_URL}/api/marketplace/checkout/${product?.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    phoneNumber,
                    deliveryAddress,
                    paymentMethod: 'mpesa',
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setSuccess('Check your phone for M-Pesa PIN prompt!');
                setTimeout(() => {
                    router.push(`/orders/${data.orderId}`);
                }, 3000);
            } else {
                setError(data.error || 'Checkout failed');
            }
        } catch (error) {
            setError('Network error. Please try again.');
        } finally {
            setBuying(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="animate-pulse">
                        <div className="h-96 bg-[var(--bg-tertiary)] rounded-lg"></div>
                    </div>
                    <div className="animate-pulse">
                        <div className="h-8 bg-[var(--bg-tertiary)] rounded w-3/4 mb-4"></div>
                        <div className="h-6 bg-[var(--bg-tertiary)] rounded w-1/4 mb-4"></div>
                        <div className="h-4 bg-[var(--bg-tertiary)] rounded w-full mb-2"></div>
                        <div className="h-4 bg-[var(--bg-tertiary)] rounded w-2/3"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="card-dark text-center py-12">
                    <span className="text-5xl mb-4 block">😕</span>
                    <h3 className="text-xl font-bold text-white mb-2">Product Not Found</h3>
                    <p className="text-[var(--text-secondary)] mb-4">
                        This product doesn&apos;t exist or has been removed.
                    </p>
                    <Link href="/marketplace" className="btn-primary">
                        Back to Marketplace
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <nav className="mb-6 text-[var(--text-secondary)]">
                <Link href="/marketplace" className="hover:text-white">
                    Marketplace
                </Link>
                <span className="mx-2">/</span>
                <span className="text-white">{product.name}</span>
            </nav>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="card-dark flex items-center justify-center h-96">
                    {product.imagePath ? (
                        <img
                            src={`${API_URL}/uploads/${product.imagePath}`}
                            alt={product.name}
                            className="max-h-full max-w-full object-contain"
                        />
                    ) : (
                        <span className="text-8xl">📦</span>
                    )}
                </div>

                <div>
                    <span className="badge bg-[var(--accent-purple)] mb-4">{product.category}</span>
                    <h1 className="text-3xl font-bold text-white mb-2">{product.name}</h1>
                    <p className="text-[var(--text-muted)] mb-4">
                        Sold by <span className="text-[var(--accent-gold)]">{product.seller.businessName}</span>
                    </p>

                    <p className="text-[var(--text-secondary)] mb-6">{product.description}</p>

                    <div className="flex items-center gap-4 mb-6">
                        <span className="text-3xl font-bold text-[var(--accent-gold)]">
                            KES {product.price.toLocaleString()}
                        </span>
                        <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                    </div>

                    {!showCheckout ? (
                        <button
                            onClick={() => setShowCheckout(true)}
                            disabled={product.stock === 0 || !token}
                            className="btn-primary w-full disabled:opacity-50"
                        >
                            {!token ? 'Login to Buy' : product.stock === 0 ? 'Out of Stock' : 'Buy with M-Pesa'}
                        </button>
                    ) : (
                        <div className="card-dark mt-4">
                            <h3 className="text-lg font-bold text-white mb-4">
                                <span className="text-green-500 mr-2">📱</span>
                                Pay with M-Pesa
                            </h3>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="mb-4 p-3 bg-green-500/20 border border-green-500 rounded-lg text-green-400">
                                    {success}
                                </div>
                            )}

                            <form onSubmit={handleCheckout} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-[var(--text-secondary)] mb-2">
                                        Safaricom Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        className="input-dark"
                                        placeholder="0712345678"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-[var(--text-secondary)] mb-2">
                                        Delivery Address
                                    </label>
                                    <textarea
                                        value={deliveryAddress}
                                        onChange={(e) => setDeliveryAddress(e.target.value)}
                                        className="input-dark"
                                        placeholder="Enter your delivery address"
                                        rows={3}
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowCheckout(false)}
                                        className="btn-outline flex-1"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={buying}
                                        className="btn-primary flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50"
                                    >
                                        {buying ? 'Processing...' : `Pay KES ${product.price.toLocaleString()}`}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
