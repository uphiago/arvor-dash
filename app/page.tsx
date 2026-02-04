'use client';

import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatWindow } from '../components/ChatWindow';
import { cn } from '../lib/utils';

export default function Dashboard() {
    const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleDeleted = () => {
        setSelectedPhone(null);
        setRefreshKey((prev) => prev + 1); // Refresh list
    };

    return (
        <div className="flex h-screen w-full overflow-hidden">
            <div className={cn("w-full md:w-auto h-full", selectedPhone ? "hidden md:block" : "block")}>
                <Sidebar
                    onSelect={setSelectedPhone}
                    selectedPhone={selectedPhone}
                    refreshTrigger={refreshKey}
                />
            </div>
            <main className={cn("flex-1 h-full w-full", !selectedPhone ? "hidden md:block" : "block")}>
                {selectedPhone ? (
                    <ChatWindow
                        phone={selectedPhone}
                        onDeleted={handleDeleted}
                        onBack={() => setSelectedPhone(null)}
                    />
                ) : (
                    <div className="h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                        <div className="w-24 h-24 bg-slate-200 rounded-full mb-4 flex items-center justify-center">
                            <svg
                                className="w-12 h-12 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                />
                            </svg>
                        </div>
                        <p className="text-lg font-medium">Selecione uma conversa para começar</p>
                    </div>
                )}
            </main>
        </div>
    );
}
