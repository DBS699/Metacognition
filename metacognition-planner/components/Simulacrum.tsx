import React, { useState, useEffect } from 'react';
import { GamificationState } from '../types';
import { AvatarUploader } from './AvatarUploader';

interface SimulacrumProps {
    gamification: GamificationState;
    onUpdateAvatar?: (originalUrl: string) => void;
    onSetAvatarGenerating?: (isGenerating: boolean) => void;
    apiKey?: string;
}

export const Simulacrum: React.FC<SimulacrumProps> = ({
    gamification,
    onUpdateAvatar,
    onSetAvatarGenerating,
    apiKey
}) => {
    const { moodScore, avatar } = gamification;
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    // Parallax Effect
    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setMousePos({ x, y });
    };

    const handleMouseLeave = () => setMousePos({ x: 0, y: 0 });

    // Determine state
    let state: 'ascended' | 'focused' | 'glitch' = 'focused';
    if (moodScore >= 90) state = 'ascended';
    if (moodScore < 40) state = 'glitch';

    // Config for styles
    const config = {
        ascended: {
            message: 'OPTIMAL SELF',
            subtext: 'You are aligned with your future.',
            glow: 'shadow-[0_0_40px_rgba(99,102,241,0.5)] border-indigo-200'
        },
        focused: {
            message: 'FUTURE SELF',
            subtext: 'Awaiting your next move.',
            glow: 'shadow-lg border-stone-200'
        },
        glitch: {
            message: 'TEMPORAL DRIFT',
            subtext: 'Connection fading. Focus needed.',
            glow: 'shadow-[0_0_20px_rgba(220,38,38,0.4)] border-red-500'
        }
    };
    const current = config[state];

    // If no avatar, show uploader
    if (!avatar) {
        return (
            <div className="mb-6">
                <div className="text-[10px] uppercase font-bold tracking-widest opacity-60 mb-2">The Simulacrum</div>
                {onUpdateAvatar && onSetAvatarGenerating ? (
                    <AvatarUploader
                        apiKey={apiKey}
                        isGenerating={false}
                        onUploadStart={() => onSetAvatarGenerating(true)}
                        onUploadComplete={onUpdateAvatar}
                        onError={(msg) => alert(msg)}
                    />
                ) : (
                    <div className="text-xs text-red-500">Avatar functions missing.</div>
                )}
            </div>
        );
    }

    // Parallax / Glitch Transforms
    const transformStyle = {
        transform: `perspective(1000px) rotateY(${mousePos.x * 25}deg) rotateX(${mousePos.y * -25}deg) scale(${state === 'ascended' ? 1.1 : 1.02})`,
    };

    return (
        <div className="mb-6">
            <div className="text-[10px] uppercase font-bold tracking-widest opacity-60 mb-2 text-center lg:text-left">
                {state === 'glitch' ? <span className="text-red-500 animate-pulse">!! SIGNAL LOST !!</span> : 'The Simulacrum'}
            </div>

            <div
                className={`
          relative w-full aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-700
          ${current.glow}
          ${state === 'glitch' ? 'animate-glitch' : ''}
        `}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={transformStyle}
            >
                {/* The Avatar Image */}
                <img
                    src={avatar.agedUrl}
                    alt="Future Self"
                    className={`
            w-full h-full object-cover transition-all duration-700
            ${state === 'glitch' ? 'grayscale contrast-150 brightness-75' : 'grayscale-0'}
            ${state === 'ascended' ? 'brightness-110 saturate-110' : ''}
          `}
                />

                {/* Overlay Effects */}
                <div className={`
          absolute inset-0 pointer-events-none 
          bg-gradient-to-t from-black/80 via-transparent to-transparent
          opacity-80
        `} />

                {state === 'glitch' && (
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay animate-pulse"></div>
                )}

                {/* Aging Overlay */}
                {avatar.isGenerating && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20 animate-in fade-in duration-500">
                        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                        <div className="text-white font-mono text-xs font-bold animate-pulse">
                            CALCULATING TIMELINE
                        </div>
                    </div>
                )}

                {/* Avatar Status Text */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className={`font-mono font-bold text-sm mb-0.5 ${state === 'glitch' ? 'text-red-400' : 'text-white'}`}>
                        {current.message}
                    </div>
                    <div className="text-[10px] opacity-70 leading-tight">
                        {current.subtext}
                    </div>

                    {/* Mood Bar */}
                    <div className="w-full h-0.5 bg-white/20 rounded-full mt-3">
                        <div
                            className={`h-full transition-all duration-500 ${state === 'glitch' ? 'bg-red-500' : 'bg-emerald-400'}`}
                            style={{ width: `${moodScore}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        </div>
    );
};
