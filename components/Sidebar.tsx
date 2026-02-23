'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, RotateCw, Settings } from 'lucide-react';
import { cn, formatPhone } from '../lib/utils';
import type { Lead } from '../lib/types';

const STATUS_LABEL: Record<string, string> = {
    lead: 'Novo',
    qualificado: 'Qualificado',
    frio: 'Frio',
};

const STATUS_STYLE: Record<string, string> = {
    lead: 'bg-amber-500/20 text-amber-400',
    qualificado: 'bg-emerald-500/20 text-emerald-400',
    frio: 'bg-slate-700 text-slate-400',
};

export function Sidebar({
    onSelect,
    selectedLead,
    refreshTrigger,
}: {
    onSelect: (lead: Lead) => void;
    selectedLead: Lead | null;
    refreshTrigger: number;
}) {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/leads');
            const data = await res.json();
            if (data.leads) setLeads(data.leads);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLeads(); }, [refreshTrigger]);

    const filtered = leads.filter((l) => {
        if (!search) return true;
        const term = search.toLowerCase();
        return (
            (l.nome || '').toLowerCase().includes(term) ||
            l.wa_id.includes(search) ||
            (l.telefone || '').includes(search)
        );
    });

    return (
        <div className="w-full md:w-80 h-screen flex flex-col bg-[#111827]">
            <div className="px-4 py-3.5 border-b border-white/5 flex justify-between items-center bg-[#0f172a]">
                <h1 className="font-semibold text-indigo-400 tracking-tight text-sm">Guetro Leads</h1>
                <div className="flex items-center gap-0.5">
                    <button
                        onClick={fetchLeads}
                        disabled={loading}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500 hover:text-slate-300"
                        title="Atualizar"
                    >
                        <RotateCw size={17} className={cn(loading && 'animate-spin text-indigo-400')} />
                    </button>
                    <Link
                        href="/config"
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500 hover:text-indigo-400"
                        title="Configurações"
                    >
                        <Settings size={17} />
                    </Link>
                </div>
            </div>

            <div className="px-3 py-2.5 bg-[#0f172a] border-b border-white/5">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-600" size={14} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nome ou telefone..."
                        className="w-full pl-8 pr-4 py-2 bg-white/5 rounded-lg text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto dark-scrollbar">
                {filtered.map((lead) => (
                    <div
                        key={lead.id}
                        onClick={() => onSelect(lead)}
                        className={cn(
                            'px-4 py-3.5 border-b border-white/[0.04] cursor-pointer transition-all flex items-center gap-3 hover:bg-white/[0.04]',
                            selectedLead?.id === lead.id && 'bg-indigo-600/10 border-l-2 border-l-indigo-500 pl-[14px]'
                        )}
                    >
                        <div className={cn(
                            'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border',
                            lead.status === 'qualificado' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' :
                            lead.status === 'frio'        ? 'bg-slate-700/50 text-slate-500 border-white/[0.06]' :
                                                           'bg-amber-500/15 text-amber-400 border-amber-500/20'
                        )}>
                            {(lead.nome || lead.wa_id).charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-slate-200 truncate text-sm">
                                    {lead.nome || formatPhone(lead.wa_id)}
                                </span>
                                <span className={cn(
                                    'text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase shrink-0',
                                    STATUS_STYLE[lead.status]
                                )}>
                                    {STATUS_LABEL[lead.status]}
                                </span>
                            </div>
                            <div className="text-xs text-slate-600 truncate mt-0.5">
                                {lead.nome ? formatPhone(lead.wa_id) : ''}
                                {lead.corretor_nome ? ` · ${lead.corretor_nome}` : ''}
                            </div>
                        </div>
                    </div>
                ))}
                {filtered.length === 0 && !loading && (
                    <div className="p-8 text-center text-slate-600 text-sm">Nenhum lead encontrado.</div>
                )}
            </div>
        </div>
    );
}
