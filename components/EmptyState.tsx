'use client';

interface EmptyStateProps {
    category: string;
}

export default function EmptyState({ category }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-6">
            <div className="relative mb-10">
                <div className="absolute inset-0 bg-purple-500/10 blur-3xl rounded-full"></div>
                <div className="relative w-32 h-32 rounded-3xl bg-[#111115] border border-white/5 flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-4 tracking-tight font-serif italic">No tasks found</h3>
            <p className="text-[15px] text-gray-500 text-center max-w-[280px] leading-relaxed font-medium">
                {category === 'ALL'
                    ? "Looks like you're all caught up! Take a moment to breathe and enjoy your day."
                    : `Your ${category} list is currently empty. Ready to add something important?`}
            </p>
        </div>
    );
}
