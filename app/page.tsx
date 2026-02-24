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
        <div className="flex h-dvh min-h-dvh w-full overflow-hidden bg-[#0d1117]">
            <div className={cn("h-full w-full md:w-auto", selectedLead ? "hidden md:block" : "block")}>
                <Sidebar
                    onSelect={setSelectedLead}
                    selectedLead={selectedLead}
                    refreshTrigger={refreshKey}
                />
            </div>
            <main className={cn("h-full w-full flex-1", !selectedLead ? "hidden md:block" : "block")}>
                {selectedLead ? (
                    <ChatWindow
                        lead={selectedLead}
                        onDeleted={handleDeleted}
                        onBack={() => setSelectedLead(null)}
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center bg-[#0d1117] px-6 text-center">
                        <div className="w-14 h-14 bg-white/5 rounded-2xl border border-white/[0.07] mb-4 flex items-center justify-center">
                            <svg className="w-7 h-7 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-slate-500">Selecione um lead para ver a conversa</p>
                        <p className="text-xs text-slate-600 mt-1">As mensagens aparecerão aqui</p>
                    </div>
                )}
            </main>
        </div>
    );
}
