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
        <div className="flex h-screen w-full overflow-hidden">
            <div className={cn("w-full md:w-auto h-full", selectedLead ? "hidden md:block" : "block")}>
                <Sidebar
                    onSelect={setSelectedLead}
                    selectedLead={selectedLead}
                    refreshTrigger={refreshKey}
                />
            </div>
            <main className={cn("flex-1 h-full w-full", !selectedLead ? "hidden md:block" : "block")}>
                {selectedLead ? (
                    <ChatWindow
                        lead={selectedLead}
                        onDeleted={handleDeleted}
                        onBack={() => setSelectedLead(null)}
                    />
                ) : (
                    <div className="h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 mb-5 flex items-center justify-center">
                            <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-slate-500">Selecione um lead para ver a conversa</p>
                        <p className="text-xs text-slate-400 mt-1">As mensagens aparecerão aqui</p>
                    </div>
                )}
            </main>
        </div>
    );
}
