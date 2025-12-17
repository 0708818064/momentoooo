import MinigamesContent from './MinigamesContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    return [{ challengeId: '_' }];
}

export default function MinigamesHub() {
    return <MinigamesContent />;
}
