'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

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
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center relative overflow-hidden"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1e1b4b 0%, #0d1117 55%)' }}
        >
            {/* Subtle grid overlay */}
            <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                }}
            />

            <div className="w-full max-w-sm px-4 relative z-10">
                <div className="bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-2xl">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-14 h-14 bg-indigo-600/20 rounded-2xl flex items-center justify-center mb-4 text-indigo-400 ring-1 ring-indigo-500/30">
                            <Lock size={26} />
                        </div>
                        <h1 className="text-xl font-bold text-white">Acesso Restrito</h1>
                        <p className="text-slate-500 text-sm mt-1">Dashboard Guetro Leads</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Usuário</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder:text-slate-600 focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500/40 outline-none transition-all"
                                placeholder="Seu usuário"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Senha</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder:text-slate-600 focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500/40 outline-none transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg text-center">
                                {error}
                            </div>
                        )}
                        <button
                            type="submit"
                            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-500 transition-colors text-sm font-medium shadow-lg shadow-indigo-900/30 active:scale-[0.98] mt-2"
                        >
                            Entrar na Plataforma
                        </button>
                    </form>
                </div>
            </div>

            <div className="absolute bottom-6 text-slate-700 text-xs">
                &copy; 2026 Guetro Seguros
            </div>
        </div>
    );
}
