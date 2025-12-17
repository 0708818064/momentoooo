import QuizContent from './QuizContent';

// Pre-generate a placeholder page for static export
export async function generateStaticParams() {
    return [{ challengeId: '_' }];
}

export default function QuizGame() {
    return <QuizContent />;
}
