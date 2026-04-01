'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, RotateCw, Settings, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { cn, formatPhone } from '../lib/utils';
import type { Lead } from '../lib/types';

const STATUS_LABEL: Record<string, string> = {
    lead: 'Novo',
    qualificado: 'Qualificado',
    frio: 'Frio',
};

const STATUS_STYLE: Record<string, string> = {
    lead: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    qualificado: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    frio: 'bg-slate-700 text-slate-300 border border-slate-600',
};

const STATUS_FILTERS = [
    { value: 'all', label: 'Todos' },
    { value: 'lead', label: 'Novo' },
    { value: 'qualificado', label: 'Qualificado' },
    { value: 'frio', label: 'Frio' },
] as const;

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
    const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]['value']>('all');
    const [corretorFilter, setCorretorFilter] = useState('all');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [corretorMenuOpen, setCorretorMenuOpen] = useState(false);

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

    const corretorOptions = leads.reduce<{ value: string; label: string }[]>((acc, lead) => {
        const value = lead.corretor_id ?? '__none__';
        if (acc.some((item) => item.value === value)) return acc;
        acc.push({ value, label: lead.corretor_nome?.trim() || 'Sem corretor' });
        return acc;
    }, []).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

    const filtered = leads.filter((lead) => {
        if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
        if (corretorFilter !== 'all') {
            if (corretorFilter === '__none__' && lead.corretor_id) return false;
            if (corretorFilter !== '__none__' && lead.corretor_id !== corretorFilter) return false;
        }
        if (!search) return true;

        const term = search.toLowerCase();
        return (
            (lead.nome || '').toLowerCase().includes(term) ||
            lead.wa_id.includes(search) ||
            (lead.telefone || '').includes(search) ||
            (lead.corretor_nome || '').toLowerCase().includes(term)
        );
    });

    const activeFiltersCount = Number(statusFilter !== 'all') + Number(corretorFilter !== 'all');
    const hasFilters = activeFiltersCount > 0;
    const selectedCorretorLabel =
        corretorFilter === 'all'
            ? 'Todos os corretores'
            : corretorOptions.find((item) => item.value === corretorFilter)?.label || 'Corretor';

    return (
        <div className="w-full md:w-80 lg:w-[23rem] h-full min-h-0 flex flex-col bg-slate-900 select-none">
            <div className="px-4 py-3.5 border-b border-slate-800 flex justify-between items-center bg-slate-900 shrink-0">
                <h1 className="font-semibold text-teal-400 tracking-tight text-sm">Arvorin Leads</h1>
                <div className="flex items-center gap-0.5">
                    <button
                        onClick={fetchLeads}
                        disabled={loading}
                        className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500 hover:text-slate-300"
                        title="Atualizar"
                    >
                        <RotateCw size={17} className={cn(loading && 'animate-spin text-teal-400')} />
                    </button>
                    <Link
                        href="/config"
                        className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500 hover:text-teal-400"
                        title="Configurações"
                    >
                        <Settings size={17} />
                    </Link>
                </div>
            </div>

            <div className="px-3 py-2.5 bg-slate-900 border-b border-slate-800 shrink-0">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-600" size={14} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nome ou telefone..."
                        className="w-full pl-8 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-400/30 transition-all"
                    />
                </div>
                <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950">
                    <button
                        type="button"
                        onClick={() =>
                            setFiltersOpen((prev) => {
                                if (prev) setCorretorMenuOpen(false);
                                return !prev;
                            })
                        }
                        className="w-full px-2.5 py-2 flex items-center justify-between text-xs text-slate-300"
                    >
                        <span className="flex items-center gap-2 text-slate-300">
                            <SlidersHorizontal size={13} className="text-teal-300" />
                            Filtros
                            <span
                                className={cn(
                                    'inline-flex min-w-5 h-4 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold bg-teal-400/20 text-teal-300 border border-teal-400/30 tabular-nums transition-opacity',
                                    !hasFilters && 'opacity-0'
                                )}
                            >
                                {activeFiltersCount}
                            </span>
                        </span>
                        <ChevronDown size={14} className={cn('text-slate-500 transition-transform', filtersOpen && 'rotate-180')} />
                    </button>

                    {filtersOpen && (
                        <div className="border-t border-slate-800 p-2.5">
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                {STATUS_FILTERS.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setStatusFilter(option.value)}
                                        className={cn(
                                            'rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap transition-colors',
                                            statusFilter === option.value
                                                ? 'border-teal-400/70 bg-teal-400/20 text-teal-300'
                                                : 'border-slate-700 bg-slate-900 text-slate-500 hover:text-slate-300'
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-2 relative">
                                <button
                                    type="button"
                                    onClick={() => setCorretorMenuOpen((prev) => !prev)}
                                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-400/30 flex items-center justify-between gap-2"
                                >
                                    <span className="truncate">{selectedCorretorLabel}</span>
                                    <ChevronDown size={13} className={cn('shrink-0 text-slate-500 transition-transform', corretorMenuOpen && 'rotate-180')} />
                                </button>
                                {corretorMenuOpen && (
                                    <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-xl">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCorretorFilter('all');
                                                setCorretorMenuOpen(false);
                                            }}
                                            className="w-full px-2.5 py-2 text-left text-xs text-slate-300 hover:bg-slate-800 flex items-center justify-between gap-2"
                                        >
                                            <span className="truncate">Todos os corretores</span>
                                            {corretorFilter === 'all' && <Check size={12} className="text-teal-300 shrink-0" />}
                                        </button>
                                        {corretorOptions.map((corretor) => (
                                            <button
                                                key={corretor.value}
                                                type="button"
                                                onClick={() => {
                                                    setCorretorFilter(corretor.value);
                                                    setCorretorMenuOpen(false);
                                                }}
                                                className="w-full px-2.5 py-2 text-left text-xs text-slate-300 hover:bg-slate-800 flex items-center justify-between gap-2"
                                            >
                                                <span className="truncate">{corretor.label}</span>
                                                {corretorFilter === corretor.value && <Check size={12} className="text-teal-300 shrink-0" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="mt-2 h-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter('all');
                                        setCorretorFilter('all');
                                        setCorretorMenuOpen(false);
                                    }}
                                    className={cn(
                                        'text-[11px] font-medium text-teal-300 hover:text-teal-200 transition-colors',
                                        !hasFilters && 'invisible pointer-events-none'
                                    )}
                                >
                                    Limpar filtros
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-2 text-[11px] text-slate-500">
                    Exibindo {filtered.length} de {leads.length} leads
                </div>
            </div>

            <div className="flex-1 overflow-y-auto dark-scrollbar">
                {filtered.map((lead) => (
                    <div
                        key={lead.id}
                        onClick={() => onSelect(lead)}
                        className={cn(
                            'px-4 py-3.5 border-b border-slate-800 cursor-pointer transition-all flex items-center gap-3 hover:bg-slate-800/70',
                            selectedLead?.id === lead.id && 'bg-teal-400/10 border-l-2 border-l-teal-400 pl-[14px]'
                        )}
                    >
                        <div className={cn(
                            'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border',
                            lead.status === 'qualificado' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' :
                            lead.status === 'frio'        ? 'bg-slate-800 text-slate-500 border-slate-700' :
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
