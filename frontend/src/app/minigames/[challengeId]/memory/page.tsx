import MemoryContent from './MemoryContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    return [{ challengeId: '_' }];
}

export default function MemoryGame() {
    return <MemoryContent />;
}
