'use client';

import { useEffect, useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Trash2, FileDown, Phone, RotateCw, ArrowLeft } from 'lucide-react';
import { Message } from '../lib/types';
import { cn, formatPhone, formatTime } from '../lib/utils';
import { Skeleton } from './ui/skeleton';
import { PinModal } from './ui/pin-modal';

export function ChatWindow({
    phone,
    onDeleted,
    onBack
}: {
    phone: string;
    onDeleted: () => void;
    onBack: () => void;
}) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [showPinModal, setShowPinModal] = useState(false);
    const [pinError, setPinError] = useState('');
    const printRef = useRef<HTMLDivElement>(null);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/conversations/${phone}`);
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
        fetchMessages();
    }, [phone]);

    const handleDeleteClick = () => {
        setPinError('');
        setShowPinModal(true);
    };

    const handlePinSubmit = async (pin: string) => {
        const res = await fetch(`/api/conversations/${phone}`, {
            method: 'DELETE',
            headers: { 'x-delete-password': pin }
        });

        if (res.ok) {
            setShowPinModal(false);
            onDeleted();
        } else {
            setPinError('PIN incorreto. Tente novamente.');
        }
    };

    const handlePrint = useReactToPrint({
        contentRef: printRef as React.RefObject<Element>,
        documentTitle: `chat-${phone}`,
    });

    return (
        <>
            <div className="flex flex-col h-screen bg-slate-200 animate-in fade-in duration-200">
                {/* Header */}
                <div className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-6 shadow-sm z-10">
                    <div className="flex items-center gap-3">
                        <button onClick={onBack} className="md:hidden text-slate-500 hover:bg-slate-100 p-2 rounded-full">
                            <ArrowLeft size={20} />
                        </button>
                        <div className="w-10 h-10 rounded-full bg-[#224191] flex items-center justify-center text-white shrink-0">
                            <Phone size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="font-bold text-slate-800 select-all text-sm md:text-base truncate">{formatPhone(phone)}</h2>
                            <span className="text-xs text-slate-500 md:inline hidden">Online via WhatsApp</span>
                            <span className="text-xs text-slate-500 md:hidden inline">Online</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={`https://wa.me/${phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-green-100 text-green-600 rounded-md flex items-center gap-2 text-sm font-medium"
                            title="Abrir no WhatsApp"
                        >
                            <Phone size={18} /> <span className="hidden md:inline">WhatsApp</span>
                        </a>
                        <button
                            onClick={() => fetchMessages()}
                            className="p-2 hover:bg-slate-100 rounded-md text-slate-600 flex items-center gap-2 text-sm font-medium"
                            title="Atualizar"
                        >
                            <RotateCw size={18} className={cn(loading && 'animate-spin')} /> <span className="hidden md:inline">Atualizar</span>
                        </button>
                        <button
                            onClick={() => handlePrint()}
                            className="p-2 hover:bg-slate-100 rounded-md text-slate-600 flex items-center gap-2 text-sm font-medium"
                        >
                            <FileDown size={18} /> <span className="hidden md:inline">PDF</span>
                        </button>
                        <button
                            onClick={handleDeleteClick}
                            className="p-2 hover:bg-red-50 text-red-600 rounded-md flex items-center gap-2 text-sm font-medium"
                        >
                            <Trash2 size={18} /> <span className="hidden md:inline">Apagar</span>
                        </button>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 bg-[#e5ddd5]" ref={printRef}>
                    {loading && messages.length === 0 ? (
                        <div className="flex flex-col gap-4 max-w-4xl mx-auto">
                            <div className="self-start"><Skeleton className="h-12 w-48 rounded-lg rounded-tl-none bg-white" /></div>
                            <div className="self-end"><Skeleton className="h-24 w-64 rounded-lg rounded-tr-none bg-green-100" /></div>
                            <div className="self-start"><Skeleton className="h-8 w-32 rounded-lg rounded-tl-none bg-white" /></div>
                            <div className="self-end"><Skeleton className="h-16 w-52 rounded-lg rounded-tr-none bg-green-100" /></div>
                        </div>
                    ) : (
                        <>
                            <div className="hidden print:block mb-8 border-b pb-4">
                                <h1 className="text-2xl font-bold text-slate-800">Histórico de Conversa</h1>
                                <div className="mt-2 text-sm text-slate-600">
                                    <p><strong>Telefone:</strong> {formatPhone(phone)}</p>
                                    <p><strong>Gerado em:</strong> {new Date().toLocaleString('pt-BR')}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 max-w-4xl mx-auto">
                                {messages.map((msg, i) => (
                                    <div
                                        key={i}
                                        className={cn(
                                            'max-w-[70%] p-3 rounded-lg shadow-sm text-sm leading-relaxed relative break-words',
                                            msg.role === 'user' || msg.role === 'system'
                                                ? 'self-start bg-white text-slate-900 rounded-tl-none'
                                                : 'self-end bg-[#dcf8c6] text-slate-900 rounded-tr-none'
                                        )}
                                    >
                                        {msg.role === 'system' ? (
                                            <div className="text-xs text-center text-slate-500 w-full italic bg-transparent shadow-none">
                                                {msg.content}
                                            </div>
                                        ) : (
                                            <>
                                                <span>{msg.content}</span>
                                                {msg.timestamp && (
                                                    <div className={cn(
                                                        "text-[10px] mt-1 text-right ml-2 opacity-70",
                                                        msg.role !== 'user' ? "text-slate-600" : "text-slate-500"
                                                    )}>
                                                        {formatTime(msg.timestamp)}
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ))}
                                {messages.length === 0 && !loading && (
                                    <div className="text-center mt-10 text-slate-500 bg-slate-100/50 p-2 rounded inline-block mx-auto">
                                        Nenhuma mensagem encontrada.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            <PinModal
                isOpen={showPinModal}
                onClose={() => setShowPinModal(false)}
                onSubmit={handlePinSubmit}
                error={pinError}
            />
        </>
    );
}
