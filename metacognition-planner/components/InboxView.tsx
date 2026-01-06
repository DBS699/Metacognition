import React, { useState } from 'react';
import { Note } from '../types';
import { Send, Trash2 } from 'lucide-react';

interface InboxViewProps {
  notes: Note[];
  onAddNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({ notes, onAddNote, onDeleteNote }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAddNote(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  }

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Inbox</h1>
        <p className="text-stone-500 mt-1">Capture first, structure later. Your mental buffer.</p>
      </header>

      {/* Input Area */}
      <div className="mb-8">
        <form onSubmit={handleSubmit} className="relative group">
            <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="What's on your mind?"
                className="w-full p-5 pr-14 rounded-2xl border border-stone-200 bg-white shadow-sm focus:shadow-md focus:border-stone-400 focus:ring-0 transition-all resize-none h-32 text-lg"
            />
            <button 
                type="submit"
                className={`absolute bottom-4 right-4 p-2 rounded-full transition-all ${input.trim() ? 'bg-stone-800 text-white hover:bg-stone-700' : 'bg-stone-100 text-stone-300'}`}
                disabled={!input.trim()}
            >
                <Send size={20} />
            </button>
        </form>
      </div>

      {/* Notes Stream */}
      <div className="flex-1 space-y-4 overflow-y-auto pb-10">
        {notes.length === 0 && (
            <div className="text-center py-20 text-stone-300">
                Your mind is clear. <br/> Notes will appear here.
            </div>
        )}
        {notes.map((note) => (
          <div key={note.id} className="group bg-white p-5 rounded-2xl border border-stone-200 shadow-sm hover:border-stone-300 transition-colors flex justify-between items-start animate-fade-in-up">
            <div className="whitespace-pre-wrap text-stone-800 leading-relaxed font-light">{note.content}</div>
            <div className="flex flex-col items-end ml-4 space-y-2">
                <span className="text-xs text-stone-400 font-mono whitespace-nowrap">
                    {new Date(note.timestamp).toLocaleDateString(undefined, {weekday: 'short', hour: '2-digit', minute:'2-digit'})}
                </span>
                <button 
                    onClick={() => onDeleteNote(note.id)}
                    className="text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <Trash2 size={16} />
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};