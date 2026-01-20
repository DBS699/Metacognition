import React, { useState, useEffect } from 'react';
import { ShieldCheck, Key, Wand2, UserX, Trash2, ChevronRight } from 'lucide-react';

interface SettingsViewProps {
    apiKey: string;
    replicateApiKey?: string;
    onSaveKeys: (geminiKey: string, replicateKey: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ apiKey, replicateApiKey, onSaveKeys }) => {
    const [geminiInput, setGeminiInput] = useState(apiKey || '');
    const [replicateInput, setReplicateInput] = useState(replicateApiKey || '');
    const [showSuccess, setShowSuccess] = useState(false);
    const [confirmAction, setConfirmAction] = useState<'avatar' | 'all' | null>(null);

    useEffect(() => {
        setGeminiInput(apiKey || '');
        setReplicateInput(replicateApiKey || '');
    }, [apiKey, replicateApiKey]);

    const handleSave = () => {
        onSaveKeys(geminiInput, replicateInput);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const handleResetAvatar = () => {
        const STORAGE_KEY = 'metacognition-planner-v1';
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const data = JSON.parse(stored);
                if (data.gamification) {
                    delete data.gamification.avatar;
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
                    window.location.reload();
                }
            }
        } catch (e) {
            console.error("Failed to reset avatar", e);
        }
    };

    const handleClearReset = () => {
        localStorage.removeItem('metacognition-planner-v1');
        window.location.reload();
    };

    return (
        <div className="max-w-3xl mx-auto mt-6 px-4">
            <header className="mb-8 text-center sm:text-left">
                <h1 className="text-3xl font-bold text-ink tracking-tight">Settings</h1>
                <p className="text-subtle mt-1.5 font-medium">Manage your identity and connections.</p>
            </header>

            {/* AI Connection Group */}
            <h3 className="text-xs font-semibold text-subtle uppercase tracking-wider ml-4 mb-2">Intelligence</h3>
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden mb-8 border border-white/50">
                {/* Gemini Key */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center border-b border-system-gray">
                    <div className="p-2.5 bg-accent/10 text-accent rounded-xl shrink-0">
                        <Key size={22} />
                    </div>
                    <div className="flex-1 w-full">
                        <div className="flex justify-between items-center mb-1">
                            <h2 className="text-base font-semibold text-ink">Gemini API Key</h2>
                            {geminiInput && <div className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">Connected</div>}
                        </div>
                        <p className="text-sm text-subtle mb-3 leading-snug">
                            Enables autocompletion, time estimation, and planning intelligence.
                        </p>
                        <input
                            type="password"
                            value={geminiInput}
                            onChange={(e) => setGeminiInput(e.target.value)}
                            placeholder="Paste your Gemini API Key..."
                            className="w-full pl-3 pr-3 py-2 rounded-lg bg-system-gray border-none focus:ring-2 focus:ring-accent/20 text-sm font-mono text-ink placeholder-subtle/50 transition-all mb-2"
                        />
                    </div>
                </div>

                {/* Replicate Key */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl shrink-0">
                        <Wand2 size={22} />
                    </div>
                    <div className="flex-1 w-full">
                        <div className="flex justify-between items-center mb-1">
                            <h2 className="text-base font-semibold text-ink">Replicate API Key</h2>
                            {replicateInput && <div className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">Connected</div>}
                        </div>
                        <p className="text-sm text-subtle mb-3 leading-snug">
                            Required for "Future Me" AI aging (Image-to-Image generation).
                        </p>
                        <input
                            type="password"
                            value={replicateInput}
                            onChange={(e) => setReplicateInput(e.target.value)}
                            placeholder="r8_..."
                            className="w-full pl-3 pr-3 py-2 rounded-lg bg-system-gray border-none focus:ring-2 focus:ring-purple-500/20 text-sm font-mono text-ink placeholder-subtle/50 transition-all"
                        />
                    </div>
                </div>

                {/* Save Button Bar */}
                <div className="bg-system-gray/50 p-4 flex justify-end items-center gap-4">
                    <p className="text-[11px] text-subtle/60 mr-auto">
                        Keys are stored locally.
                    </p>
                    {showSuccess && (
                        <span className="text-green-600 text-sm flex items-center animate-fade-in font-medium">
                            <ShieldCheck size={16} className="mr-1.5" />
                            Saved
                        </span>
                    )}
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-ink text-zinc-100 rounded-lg text-sm font-medium hover:bg-black transition-colors shadow-sm active:scale-95"
                    >
                        Save Configuration
                    </button>
                </div>
            </div>

            {/* Data Management Group */}
            <h3 className="text-xs font-semibold text-subtle uppercase tracking-wider ml-4 mb-2">Management</h3>
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-white/50">
                {/* Reset Avatar */}
                <div className="p-4 sm:p-5 flex items-center gap-4 border-b border-system-gray">
                    <div className="p-2.5 bg-stone-100 text-stone-600 rounded-xl shrink-0">
                        <UserX size={22} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-base font-semibold text-ink">Reset Avatar</h2>
                        <p className="text-sm text-subtle">
                            Remove current "Future Self" photo.
                        </p>
                    </div>
                    {confirmAction === 'avatar' ? (
                        <div className="flex gap-2 animate-in fade-in slide-in-from-right-2">
                            <button
                                onClick={() => setConfirmAction(null)}
                                className="px-3 py-1.5 text-xs font-medium text-inc-500 hover:bg-zinc-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleResetAvatar}
                                className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors shadow-sm"
                            >
                                Confirm
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setConfirmAction('avatar')}
                            className="bg-stone-50 hover:bg-stone-100 text-stone-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                            Reset
                        </button>
                    )}
                </div>

                {/* Reset Everything */}
                <div className="p-4 sm:p-5 flex items-center gap-4">
                    <div className="p-2.5 bg-red-100 text-red-600 rounded-xl shrink-0">
                        <Trash2 size={22} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-base font-semibold text-red-600">Reset Everything</h2>
                        <p className="text-sm text-subtle">
                            Clear all data. Irreversible.
                        </p>
                    </div>
                    {confirmAction === 'all' ? (
                        <div className="flex gap-2 animate-in fade-in slide-in-from-right-2">
                            <button
                                onClick={() => setConfirmAction(null)}
                                className="px-3 py-1.5 text-xs font-medium text-inc-500 hover:bg-zinc-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleClearReset}
                                className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors shadow-sm"
                            >
                                Confirm
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setConfirmAction('all')}
                            className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-12 text-center">
                <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-soft mb-3">
                    <span className="text-xl">🍎</span>
                </div>
                <p className="text-xs text-subtle font-medium">Designed with Focus</p>
                <p className="text-[10px] text-subtle/60 mt-1">v1.1.2 • Local Storage Mode</p>
            </div>
        </div>
    );
};
