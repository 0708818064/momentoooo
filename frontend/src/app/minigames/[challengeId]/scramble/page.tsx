import ScrambleContent from './ScrambleContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    return [{ challengeId: '_' }];
}

export default function ScrambleGame() {
    return <ScrambleContent />;
}
