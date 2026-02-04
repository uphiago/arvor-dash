'use client';

import { useEffect, useState } from 'react';
import { Search, RotateCw, MessageSquare } from 'lucide-react';
import { cn, formatPhone } from '../lib/utils';

export function Sidebar({
    onSelect,
    selectedPhone,
    refreshTrigger,
}: {
    onSelect: (phone: string) => void;
    selectedPhone: string | null;
    refreshTrigger: number;
}) {
    const [phones, setPhones] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const fetchConversations = async (reindex = false) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/conversations?reindex=${reindex}`);
            const data = await res.json();
            if (data.phones) setPhones(data.phones);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, [refreshTrigger]);

    const filtered = phones.filter((p) => p.includes(search));

    return (
        <div className="w-full md:w-80 border-r border-slate-200 h-screen flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
                <h1 className="font-bold text-[#224191]">Leads Guetro</h1>
                <button
                    onClick={() => fetchConversations(true)}
                    disabled={loading}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                    title="Rescan Redis"
                >
                    <RotateCw size={18} className={cn(loading && 'animate-spin text-blue-500')} />
                </button>
            </div>

            <div className="p-4 bg-white">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar telefone..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#224191]/20 transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {filtered.map((phone) => (
                    <div
                        key={phone}
                        onClick={() => onSelect(phone)}
                        className={cn(
                            'p-4 border-b border-slate-100 cursor-pointer transition-all flex items-center gap-3 hover:bg-slate-100 hover:pl-5 active:scale-[0.99]',
                            selectedPhone === phone && 'bg-blue-50 border-l-4 border-l-[#224191] pl-5'
                        )}
                    >
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-[#224191] group-hover:text-white transition-colors">
                            <MessageSquare size={18} />
                        </div>
                        <div>
                            <div className="font-semibold text-slate-800">{formatPhone(phone)}</div>
                            <div className="text-xs text-slate-500">Ver conversa</div>
                        </div>
                    </div>
                ))}
                {filtered.length === 0 && !loading && (
                    <div className="p-8 text-center text-slate-400 text-sm">Nenhum lead encontrado.</div>
                )}
            </div>
        </div>
    );
}
