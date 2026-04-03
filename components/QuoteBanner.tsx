'use client';

import { useState, useEffect } from 'react';

const QUOTES = [
    { text: "Push through the pain. Giving up hurts more.", author: "Vegeta" },
    { text: "Power comes in response to a need, not a desire.", author: "Goku" },
    { text: "Throughout Heaven and Earth, I alone am the honored one.", author: "Gojo Satoru" },
    { text: "Know your place, fool.", author: "Ryomen Sukuna" },
    { text: "I'll win. That's all there is to it.", author: "Gojo" },
    { text: "Limits? I've never heard of them.", author: "Vegeta" },
    { text: "Push through the pain. Giving up hurts more.", author: "Vegeta" },
    { text: "Power comes in response to a need, not a desire.", author: "Goku" },
    { text: "Throughout Heaven and Earth, I alone am the honored one.", author: "Gojo Satoru" },
    { text: "Know your place, fool.", author: "Ryomen Sukuna" },
    { text: "I'll win. That's all there is to it.", author: "Gojo" },
    { text: "Limits? I've never heard of them.", author: "Vegeta" }
];

const CHARACTERS = [
    {
        name: "Vegeta",
        image: "https://th.bing.com/th/id/OIP.d7n2D_IZ_O4Fl5q4jF_5SwHaNK?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3",
        link: "https://th.bing.com/th/id/OIP.d7n2D_IZ_O4Fl5q4jF_5SwHaNK?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3"
    },
    {
        name: "Goku",
        image: "https://tse4.mm.bing.net/th/id/OIP.UxKIQ-Sk0Zf88LF58BDQaQHaNK?rs=1&pid=ImgDetMain&o=7&rm=3",
        link: "https://tse1.mm.bing.net/th/id/OIP.rhEjoxUznjDh91WtodquIQHaCe?rs=1&pid=ImgDetMain&o=7&rm=3"
    },
    {
        name: "Gojo",
        image: "https://tse3.mm.bing.net/th/id/OIP.4a40MurcQ3ZHA9fIIF4otwHaJQ?w=736&h=920&rs=1&pid=ImgDetMain&o=7&rm=3",
        link: "https://tse3.mm.bing.net/th/id/OIP.4a40MurcQ3ZHA9fIIF4otwHaJQ?w=736&h=920&rs=1&pid=ImgDetMain&o=7&rm=3"
    },
    {
        name: "Sukuna",
        image: "https://tse4.mm.bing.net/th/id/OIP.9j9C09qO8nOFrXk4o-GSRgHaNK?rs=1&pid=ImgDetMain&o=7&rm=3",
        link: "https://tse4.mm.bing.net/th/id/OIP.9j9C09qO8nOFrXk4o-GSRgHaNK?rs=1&pid=ImgDetMain&o=7&rm=3"
    }
];

export default function QuoteBanner() {
    const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentQuoteIndex((prev) => (prev + 1) % QUOTES.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative w-full h-44 rounded-[32px] overflow-hidden group mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
            {/* Background Images Layer */}
            <div className="absolute inset-0 flex">
                {CHARACTERS.map((char, i) => (
                    <a
                        key={char.name}
                        href={char.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 relative overflow-hidden block"
                    >
                        <img
                            src={char.image}
                            alt={char.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0 opacity-40 group-hover:opacity-60"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    </a>
                ))}
            </div>

            {/* Content Layer */}
            <div className="absolute inset-0 flex flex-col justify-center px-8 z-10">

                <div className="h-20 flex flex-col justify-center">
                    <p className="text-xl md:text-2xl font-serif italic text-white leading-tight transition-all duration-500 animate-in fade-in slide-in-from-left-4">
                        "{QUOTES[currentQuoteIndex].text}"
                    </p>
                    <p className="mt-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest animate-in fade-in slide-in-from-bottom-2">
                        — {QUOTES[currentQuoteIndex].author}
                    </p>
                </div>
            </div>
            <div className="absolute inset-0 border border-white/5 rounded-[32px] pointer-events-none" />
        </div>
    );
}
