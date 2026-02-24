'use client';

import { useState, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatWindow } from '../components/ChatWindow';
import { cn } from '../lib/utils';
import type { Lead } from '../lib/types';

export default function Dashboard() {
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    // displayedLead mantém o ChatWindow montado durante a animação de saída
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
            {/*
                Sidebar — sempre no fluxo normal do DOM, nunca absolute.
                No mobile preenche a tela inteira (w-full do próprio componente).
                No desktop é um flex item de largura fixa (md:w-80 do próprio componente).
            */}
            <Sidebar
                onSelect={handleSelect}
                selectedLead={selectedLead}
                refreshTrigger={refreshKey}
            />

            {/*
                Chat panel — overlay absolute no mobile, flex item estático no desktop.
                No mobile fica fora da tela (translate-x-full) quando nenhum lead está aberto,
                desliza para translate-x-0 quando um lead é selecionado.
                No desktop (md:static md:flex-1) ignora o translate e ocupa o espaço restante.
            */}
            <div
                className={cn(
                    'absolute inset-0 z-10 transition-transform duration-300 ease-out',
                    'md:static md:z-auto md:flex-1 md:translate-x-0',
                    selectedLead
                        ? 'translate-x-0'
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
                    // Estado vazio — só aparece no desktop (no mobile a sidebar já ocupa a tela)
                    <div className="hidden md:flex h-full flex-col items-center justify-center bg-slate-950 px-6 text-center select-none">
                        <div className="translate-y-12">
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
            </div>
        </div>
    );
}
