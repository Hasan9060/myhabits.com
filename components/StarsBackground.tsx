'use client';

import { useEffect, useState } from 'react';

export default function StarsBackground() {
    const [stars, setStars] = useState<{ id: number, top: string, left: string, size: string, duration: string, delay: string }[]>([]);

    useEffect(() => {
        // Generate random stars on the client to avoid hydration mismatch
        const newStars = Array.from({ length: 50 }, (_, i) => ({
            id: i,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            size: `${Math.random() * 2 + 1}px`,
            duration: `${Math.random() * 3 + 2}s`,
            delay: `${Math.random() * 5}s`
        }));
        setStars(newStars);
    }, []);

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden overflow-y-hidden">
            {stars.map((star) => (
                <div
                    key={star.id}
                    className="absolute bg-white rounded-full"
                    style={{
                        top: star.top,
                        left: star.left,
                        width: star.size,
                        height: star.size,
                        animationDuration: star.duration,
                        animationDelay: star.delay,
                        boxShadow: '0 0 4px rgba(255, 255, 255, 0.4)'
                    }}
                />
            ))}
            <style jsx>{`
                @keyframes pulse {
                    0%, 100% { opacity: 0.1; transform: scale(0.8); }
                    50% { opacity: 0.4; transform: scale(1.2); }
                }
                .animate-pulse {
                    animation: pulse infinite ease-in-out;
                }
            `}</style>
        </div>
    );
}
