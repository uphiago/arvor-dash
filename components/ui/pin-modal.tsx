'use client';

import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface PinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (pin: string) => void;
    error?: string;
    loading?: boolean;
}

export function PinModal({ isOpen, onClose, onSubmit, error, loading }: PinModalProps) {
    const [pin, setPin] = useState(['', '', '', '']);
    const [shake, setShake] = useState(false);
    const prevError = useRef('');
    const inputRefs = [
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
    ];

    useEffect(() => {
        if (!isOpen) return;
        setPin((prev) => (prev.some(Boolean) ? ['', '', '', ''] : prev));
        const timer = setTimeout(() => inputRefs[0].current?.focus(), 40);
        return () => clearTimeout(timer);
    }, [isOpen]);

    // Shake + clear PIN when a new error arrives (wrong PIN)
    useEffect(() => {
        if (!error || error === prevError.current) return;
        prevError.current = error;
        setPin(['', '', '', '']);
        setShake(true);
        const t = setTimeout(() => {
            setShake(false);
            inputRefs[0].current?.focus();
        }, 400);
        return () => clearTimeout(t);
    }, [error]);

    useEffect(() => {
        if (!error) prevError.current = '';
    }, [error]);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        const newPin = [...pin];
        newPin[index] = value.slice(-1);
        setPin(newPin);
        if (value && index < 3) {
            inputRefs[index + 1].current?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !pin[index] && index > 0) {
            inputRefs[index - 1].current?.focus();
        }
        if (e.key === 'Enter') {
            const fullPin = pin.join('');
            if (fullPin.length === 4) onSubmit(fullPin);
        }
    };

    const handleSubmit = () => {
        const fullPin = pin.join('');
        if (fullPin.length === 4) onSubmit(fullPin);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-150 select-none">
            <div className="bg-[#131929] border border-white/10 rounded-2xl p-6 w-80 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-base font-bold text-slate-100">Digite o PIN</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-500 hover:text-slate-300 hover:bg-white/5 p-1.5 rounded-lg transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                <p className="text-sm text-slate-500 mb-6 text-center pointer-events-none">
                    Insira o PIN de 4 dígitos para confirmar
                </p>

                <div className={`flex justify-center gap-3 mb-6${shake ? ' shake' : ''}`}>
                    {pin.map((digit, i) => (
                        <input
                            key={i}
                            ref={inputRefs[i]}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(i, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(i, e)}
                            className="pin-masked w-12 h-14 text-center text-2xl font-bold bg-[#0f172a] border border-white/10 text-slate-100 rounded-xl focus:bg-[#0f172a] focus:border-teal-400/60 focus:ring-1 focus:ring-teal-400/30 outline-none transition-[border-color,box-shadow]"
                        />
                    ))}
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={pin.join('').length !== 4 || loading}
                    className="w-full py-3 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    {loading ? 'Excluindo...' : 'Confirmar Exclusão'}
                </button>
            </div>
        </div>
    );
}
