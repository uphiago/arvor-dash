'use client';

import { useEffect, useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { FileDown, Phone, RotateCw, ArrowLeft, Trash2, Copy, Check, ChevronRight, ChevronLeft, Info, X } from 'lucide-react';
import type { Lead, Message } from '../lib/types';
import { cn, formatPhone, formatTime } from '../lib/utils';
import { Skeleton } from './ui/skeleton';
import { PinModal } from './ui/pin-modal';

const OPERADORA_LABEL: Record<string, string> = {
    sulamerica: 'SulAmérica',
    amil: 'Amil',
    porto: 'Porto Seguro',
};

const OPERADORA_STYLE: Record<string, string> = {
    sulamerica: 'bg-blue-50 text-blue-700 border-blue-200',
    amil: 'bg-purple-50 text-purple-700 border-purple-200',
    porto: 'bg-orange-50 text-orange-700 border-orange-200',
};

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
    if (!value) return null;
    return (
        <div>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{label}</p>
            <p className="text-sm text-slate-700 leading-snug break-words">{value}</p>
        </div>
    );
}

function LeadInfoPanel({ lead, onClose }: { lead: Lead; onClose?: () => void }) {
    const operadoraLabel = lead.operadora ? (OPERADORA_LABEL[lead.operadora] ?? lead.operadora) : null;
    const operadoraStyle = lead.operadora ? (OPERADORA_STYLE[lead.operadora] ?? 'bg-slate-100 text-slate-600 border-slate-200') : null;
    const waPhone = lead.wa_id.split('@')[0];

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 shrink-0">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Dados do Lead</p>
                {onClose && (
                    <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                        <X size={15} />
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-4 p-4 overflow-y-auto flex-1">

                {/* Identificação */}
                <InfoRow label="Nome" value={lead.nome} />
                <InfoRow label="Telefone" value={lead.telefone || (waPhone ? `+${waPhone}` : null)} />
                <InfoRow label="Corretor" value={lead.corretor_nome} />

                {lead.status && (
                    <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Status</p>
                        <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold', STATUS_STYLE[lead.status])}>
                            {STATUS_LABEL[lead.status]}
                        </span>
                    </div>
                )}

                {/* Operadora */}
                {operadoraLabel && operadoraStyle ? (
                    <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Operadora</p>
                        <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border', operadoraStyle)}>
                            {operadoraLabel}
                        </span>
                    </div>
                ) : (
                    <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Operadora</p>
                        <p className="text-sm text-slate-400 italic">Não identificada</p>
                    </div>
                )}

                {/* Plano */}
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
                    <InfoRow label="Cidade" value={lead.cidade} />
                    <InfoRow label="Beneficiários" value={lead.num_pessoas} />
                    <InfoRow label="Idades" value={lead.idades} />
                    <InfoRow label="Contratação" value={lead.cnpj_ou_pf} />
                    <InfoRow label="Hospital preferido" value={lead.hospital} />
                </div>

                {lead.obs && (
                    <div className="border-t border-slate-100 pt-4">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Observações</p>
                        <p className="text-sm text-slate-600 leading-snug break-words whitespace-pre-wrap">{lead.obs}</p>
                    </div>
                )}

                <div className="mt-auto pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Entrada</p>
                    <p className="text-xs text-slate-500">{new Date(lead.criado_em).toLocaleString('pt-BR')}</p>
                </div>
            </div>
        </div>
    );
}

const STATUS_LABEL: Record<string, string> = {
    lead: 'Novo',
    qualificado: 'Qualificado',
    frio: 'Frio',
};

const STATUS_STYLE: Record<string, string> = {
    lead: 'bg-amber-100 text-amber-700',
    qualificado: 'bg-emerald-100 text-emerald-700',
    frio: 'bg-slate-100 text-slate-500',
};

const STATUS_DOT: Record<string, string> = {
    lead: 'bg-amber-500',
    qualificado: 'bg-emerald-500',
    frio: 'bg-slate-400',
};

export function ChatWindow({
    lead,
    onDeleted,
    onBack
}: {
    lead: Lead;
    onDeleted: () => void;
    onBack: () => void;
}) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [pinOpen, setPinOpen] = useState(false);
    const [pinError, setPinError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [copiedPhone, setCopiedPhone] = useState(false);
    const [infoPanelOpen, setInfoPanelOpen] = useState(true);
    const [mobileInfoOpen, setMobileInfoOpen] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/leads/${lead.id}/messages`);
            const data = await res.json();
            setMessages(data.messages || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setMessages([]);
        setMobileInfoOpen(false);
        fetchMessages();
    }, [lead.id]);

    const handlePrint = useReactToPrint({
        contentRef: printRef as React.RefObject<Element>,
        documentTitle: `chat-${lead.wa_id}`,
    });

    const handleDeleteSubmit = async (pin: string) => {
        setDeleting(true);
        setPinError('');
        try {
            const res = await fetch(`/api/leads/${lead.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin }),
            });
            if (res.status === 204) {
                setPinOpen(false);
                onDeleted();
            } else {
                const data = await res.json();
                setPinError(data.error || 'Erro ao excluir');
            }
        } catch {
            setPinError('Erro de conexão');
        } finally {
            setDeleting(false);
        }
    };

    const displayName = lead.nome || formatPhone(lead.wa_id);
    const waPhone = lead.wa_id.split('@')[0];
    const formattedPhone = formatPhone(lead.wa_id);

    const handleCopyPhone = async () => {
        try {
            await navigator.clipboard.writeText(formattedPhone);
            setCopiedPhone(true);
            setTimeout(() => setCopiedPhone(false), 1200);
        } catch {
            setCopiedPhone(false);
        }
    };

    return (
        <div className="relative flex flex-col h-full min-h-0 bg-slate-100 md:flex-row">

            {/* Main chat column */}
            <div className="flex flex-col flex-1 min-w-0 h-full min-h-0">

                {/* Header */}
                <div className="select-none min-h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 py-2 md:px-5 shadow-sm z-10 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button onClick={onBack} className="select-none text-slate-400 hover:bg-slate-100 p-2 rounded-full transition-colors shrink-0" title="Voltar para lista">
                            <ArrowLeft size={18} />
                        </button>
                        <div className="w-9 h-9 rounded-full bg-teal-700 flex items-center justify-center text-white shrink-0">
                            <Phone size={17} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <h2 className="font-semibold text-slate-800 text-sm truncate">{displayName}</h2>
                                {lead.status && STATUS_LABEL[lead.status] && (
                                    <>
                                        <span className={cn('w-2 h-2 rounded-full shrink-0 md:hidden', STATUS_DOT[lead.status])} />
                                        <span className={cn(
                                            'hidden md:inline text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase shrink-0',
                                            STATUS_STYLE[lead.status]
                                        )}>
                                            {STATUS_LABEL[lead.status]}
                                        </span>
                                    </>
                                )}
                            </div>
                            <div className="text-xs text-slate-400 truncate flex items-center gap-2">
                                <span className="md:hidden">{formattedPhone}</span>
                                <button
                                    type="button"
                                    onClick={handleCopyPhone}
                                    className="select-none hidden md:inline-flex items-center gap-1 hover:text-slate-600 transition-colors"
                                    title="Copiar número"
                                >
                                    <span>{formattedPhone}</span>
                                    {copiedPhone ? <Check size={12} /> : <Copy size={12} />}
                                </button>
                                {lead.corretor_nome ? <span className="hidden md:inline truncate">· Corretor {lead.corretor_nome}</span> : null}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0 pl-2">
                        <a
                            href={`https://wa.me/${waPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="select-none p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors"
                            title="Abrir no WhatsApp"
                        >
                            <Phone size={15} /> <span className="hidden md:inline">WhatsApp</span>
                        </a>
                        <button
                            onClick={fetchMessages}
                            className="select-none p-2 hover:bg-slate-100 rounded-lg text-slate-400 flex items-center gap-1.5 text-xs font-medium transition-colors"
                            title="Atualizar"
                        >
                            <RotateCw size={15} className={cn(loading && 'animate-spin')} />
                            <span className="hidden md:inline">Atualizar</span>
                        </button>
                        <button
                            onClick={() => handlePrint()}
                            className="select-none p-2 hover:bg-slate-100 rounded-lg text-slate-400 flex items-center gap-1.5 text-xs font-medium transition-colors"
                        >
                            <FileDown size={15} /> <span className="hidden md:inline">PDF</span>
                        </button>
                        <button
                            onClick={() => { setPinError(''); setPinOpen(true); }}
                            className="select-none p-2 hover:bg-red-50 rounded-lg text-slate-300 hover:text-red-500 flex items-center gap-1.5 text-xs font-medium transition-colors"
                            title="Excluir lead"
                        >
                            <Trash2 size={15} />
                        </button>
                        {/* Mobile: botão I */}
                        <button
                            onClick={() => setMobileInfoOpen(true)}
                            className="select-none p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-teal-600 flex md:hidden items-center transition-colors"
                            title="Ver dados do lead"
                        >
                            <Info size={15} />
                        </button>
                        {/* Desktop: toggle sidebar */}
                        <button
                            onClick={() => setInfoPanelOpen(p => !p)}
                            className="select-none p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 hidden md:flex items-center gap-1.5 text-xs font-medium transition-colors"
                            title={infoPanelOpen ? 'Ocultar dados' : 'Ver dados'}
                        >
                            {infoPanelOpen ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-3 py-4 md:px-4 md:py-5 custom-scrollbar" ref={printRef}>
                    {loading && messages.length === 0 ? (
                        <div className="flex flex-col gap-3 max-w-3xl mx-auto select-none">
                            <div className="self-start"><Skeleton className="h-12 w-48 rounded-2xl bg-slate-200" /></div>
                            <div className="self-end"><Skeleton className="h-20 w-64 rounded-2xl bg-teal-100" /></div>
                            <div className="self-start"><Skeleton className="h-8 w-36 rounded-2xl bg-slate-200" /></div>
                            <div className="self-end"><Skeleton className="h-14 w-52 rounded-2xl bg-teal-100" /></div>
                        </div>
                    ) : (
                        <>
                            <div className="hidden print:block mb-8 border-b pb-4">
                                <h1 className="text-2xl font-bold text-slate-800">Histórico de Conversa</h1>
                                <div className="mt-2 text-sm text-slate-600">
                                    <p><strong>Lead:</strong> {displayName}</p>
                                    <p><strong>WhatsApp:</strong> {formatPhone(lead.wa_id)}</p>
                                    {lead.corretor_nome && <p><strong>Corretor:</strong> {lead.corretor_nome}</p>}
                                    <p><strong>Gerado em:</strong> {new Date().toLocaleString('pt-BR')}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5 max-w-4xl mx-auto">
                                {messages.map((msg, i) => (
                                    <div
                                        key={msg.id || i}
                                        className={cn(
                                            'max-w-[90%] md:max-w-[74%] px-4 py-3 rounded-2xl text-sm leading-6 break-words shadow-sm whitespace-pre-wrap',
                                            msg.role === 'user'
                                                ? 'self-start bg-white border border-slate-200 text-slate-900'
                                                : 'self-end bg-teal-50 border border-teal-200 text-slate-900'
                                        )}
                                    >
                                        <span>{msg.content}</span>
                                        {msg.criado_em && (
                                            <div className="text-[10px] mt-1 text-right opacity-50 select-none">
                                                {formatTime(msg.criado_em)}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {messages.length === 0 && !loading && (
                                    <div className="text-center mt-16 text-slate-400 text-sm select-none">
                                        Nenhuma mensagem encontrada.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>

                <PinModal
                    isOpen={pinOpen}
                    onClose={() => setPinOpen(false)}
                    onSubmit={handleDeleteSubmit}
                    error={pinError}
                    loading={deleting}
                />
            </div>

            {/* Info sidebar — desktop */}
            <div className={cn(
                'hidden md:flex flex-col bg-white border-l border-slate-200 shrink-0 overflow-hidden transition-all duration-200',
                infoPanelOpen ? 'w-64' : 'w-0'
            )}>
                {infoPanelOpen && <LeadInfoPanel lead={lead} />}
            </div>

            {/* Info drawer — mobile (overlay de baixo pra cima) */}
            {mobileInfoOpen && (
                <div className="md:hidden absolute inset-0 z-20 flex flex-col justify-end">
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => setMobileInfoOpen(false)}
                    />
                    <div className="relative bg-white rounded-t-2xl shadow-2xl max-h-[80vh] flex flex-col">
                        <LeadInfoPanel lead={lead} onClose={() => setMobileInfoOpen(false)} />
                    </div>
                </div>
            )}
        </div>
    );
}
