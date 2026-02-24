'use client';

import { useState, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatWindow } from '../components/ChatWindow';
import { cn } from '../lib/utils';
import type { Lead } from '../lib/types';

export default function Dashboard() {
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    // displayedLead mantém o ChatWindow montado durante a animação de saída (evita flash branco)
    const [displayedLead, setDisplayedLead] = useState<Lead | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSelect = (lead: Lead) => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setSelectedLead(lead);
        setDisplayedLead(lead);
    };

    const handleBack = () => {
        setSelectedLead(null);
        // desmonta o ChatWindow só após a transição CSS (300ms) terminar
        closeTimerRef.current = setTimeout(() => {
            setDisplayedLead(null);
            closeTimerRef.current = null;
        }, 310);
    };

    const handleDeleted = () => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setSelectedLead(null);
        setDisplayedLead(null);
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <div className="relative h-full min-h-0 w-full overflow-hidden bg-slate-950 md:flex">
            {/* Sidebar */}
            <div
                className={cn(
                    'absolute inset-0 h-full w-full transition-transform duration-300 ease-out md:static md:w-auto md:translate-x-0',
                    selectedLead
                        ? '-translate-x-full pointer-events-none md:pointer-events-auto'
                        : 'translate-x-0'
                )}
            >
                <Sidebar
                    onSelect={handleSelect}
                    selectedLead={selectedLead}
                    refreshTrigger={refreshKey}
                />
            </div>

            {/* Chat panel */}
            <main
                className={cn(
                    'absolute inset-0 h-full w-full flex-1 overflow-hidden transition-transform duration-300 ease-out md:static md:translate-x-0',
                    selectedLead
                        ? 'translate-x-0 md:pointer-events-auto'
                        : 'translate-x-full pointer-events-none md:pointer-events-auto'
                )}
            >
                {displayedLead ? (
                    <ChatWindow
                        lead={displayedLead}
                        onDeleted={handleDeleted}
                        onBack={handleBack}
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center bg-slate-950 px-6 text-center animate-in fade-in duration-200">
                        <div className="translate-y-10 md:translate-y-12">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 mx-auto">
                                <svg className="h-7 w-7 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-slate-500">Selecione um lead para ver a conversa</p>
                            <p className="text-xs text-slate-600 mt-1">As mensagens aparecerão aqui</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
