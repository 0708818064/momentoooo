import ChallengeContent from './ChallengeContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    // Return a placeholder - actual content will be loaded client-side
    return [{ id: '_' }];
}

export default function ChallengeDetailPage() {
    return <ChallengeContent />;
}
