import ProductContent from './ProductContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    return [{ id: '_' }];
}

export default function ProductDetailPage() {
    return <ProductContent />;
}
