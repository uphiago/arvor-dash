'use client';

import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface PinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (pin: string) => void;
    error?: string;
}

export function PinModal({ isOpen, onClose, onSubmit, error }: PinModalProps) {
    const [pin, setPin] = useState(['', '', '', '']);
    const inputRefs = [
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
    ];

    useEffect(() => {
        if (isOpen) {
            setPin(['', '', '', '']);
            setTimeout(() => inputRefs[0].current?.focus(), 100);
        }
    }, [isOpen]);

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
            if (fullPin.length === 4) {
                onSubmit(fullPin);
            }
        }
    };

    const handleSubmit = () => {
        const fullPin = pin.join('');
        if (fullPin.length === 4) {
            onSubmit(fullPin);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-6 w-80 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-slate-800">Digite o PIN</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
                        <X size={20} />
                    </button>
                </div>

                <p className="text-sm text-slate-500 mb-6 text-center">
                    Insira o PIN de 4 dígitos para confirmar
                </p>

                <div className="flex justify-center gap-3 mb-4">
                    {pin.map((digit, i) => (
                        <input
                            key={i}
                            ref={inputRefs[i]}
                            type="password"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(i, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(i, e)}
                            className="w-12 h-14 text-center text-2xl font-bold border-2 border-slate-200 rounded-xl focus:border-[#224191] focus:ring-2 focus:ring-[#224191]/20 outline-none transition-all"
                        />
                    ))}
                </div>

                {error && (
                    <div className="text-red-500 text-sm text-center mb-4 animate-in fade-in duration-150">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleSubmit}
                    disabled={pin.join('').length !== 4}
                    className="w-full py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Confirmar Exclusão
                </button>
            </div>
        </div>
    );
}
