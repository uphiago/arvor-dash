'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [shake, setShake] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (!error) return;
        const timer = setTimeout(() => setError(''), 1700);
        return () => clearTimeout(timer);
    }, [error]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
            headers: { 'Content-Type': 'application/json' },
        });

        if (res.ok) {
            router.push('/');
        } else {
            setError('Credenciais inválidas');
            setShake(true);
            setTimeout(() => setShake(false), 420);
        }
    };

    return (
        <div
            className="h-full min-h-full flex items-center justify-center px-4 py-8 bg-slate-950"
            style={{ backgroundImage: 'radial-gradient(circle at 50% -10%, rgba(45,212,191,0.10), transparent 55%)' }}
        >
            <div className="w-full max-w-sm">
                <div className={cn('glass-surface rounded-2xl p-8 shadow-sm relative', shake && 'shake')}>
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-14 h-14 bg-teal-400/15 rounded-2xl flex items-center justify-center mb-4 text-teal-300 border border-teal-400/30">
                            <Lock size={26} />
                        </div>
                        <h1 className="text-xl font-bold text-slate-100">Acesso Restrito</h1>
                        <p className="text-slate-500 text-sm mt-1">Dashboard Arvorin Leads</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Usuário</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => {
                                    setUsername(e.target.value);
                                    if (error) setError('');
                                }}
                                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm placeholder:text-slate-600 focus:ring-1 focus:ring-teal-400/40 focus:border-teal-400/40 outline-none transition-all"
                                placeholder="Seu usuário"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Senha</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (error) setError('');
                                }}
                                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm placeholder:text-slate-600 focus:ring-1 focus:ring-teal-400/40 focus:border-teal-400/40 outline-none transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="h-0" />
                        <button
                            type="submit"
                            className="w-full bg-teal-700 text-white py-2.5 rounded-lg hover:bg-teal-600 transition-colors text-sm font-medium active:scale-[0.98] mt-2"
                        >
                            Entrar na Plataforma
                        </button>
                    </form>
                    <div
                        className={cn(
                            'pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-8 rounded-lg border px-3 py-1.5 text-center text-[11px] font-medium shadow-lg transition-all duration-200 min-w-[170px]',
                            error
                                ? 'translate-y-0 opacity-100 bg-red-500/95 border-red-400 text-white'
                                : 'translate-y-1 opacity-0 bg-transparent border-transparent text-transparent'
                        )}
                    >
                        <span className="block">{error || ' '}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
