'use client';

import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatWindow } from '../components/ChatWindow';
import { cn } from '../lib/utils';
import type { Lead } from '../lib/types';

export default function Dashboard() {
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleDeleted = () => {
        setSelectedLead(null);
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <div className="relative h-full min-h-0 w-full overflow-hidden bg-slate-950 md:flex">
            <div
                className={cn(
                    "absolute inset-0 h-full w-full transition-all duration-300 ease-out md:static md:w-auto",
                    selectedLead
                        ? "-translate-x-6 opacity-0 pointer-events-none md:translate-x-0 md:opacity-100 md:pointer-events-auto"
                        : "translate-x-0 opacity-100"
                )}
            >
                <Sidebar
                    onSelect={setSelectedLead}
                    selectedLead={selectedLead}
                    refreshTrigger={refreshKey}
                />
            </div>
            <main
                className={cn(
                    "absolute inset-0 h-full w-full flex-1 overflow-hidden bg-slate-100 transition-all duration-300 ease-out md:static",
                    selectedLead
                        ? "translate-x-0 opacity-100"
                        : "translate-x-6 opacity-0 pointer-events-none md:translate-x-0 md:opacity-100 md:pointer-events-auto"
                )}
            >
                {selectedLead ? (
                    <ChatWindow
                        key={selectedLead.id}
                        lead={selectedLead}
                        onDeleted={handleDeleted}
                        onBack={() => setSelectedLead(null)}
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
