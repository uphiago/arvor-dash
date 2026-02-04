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
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 text-[#224191]">
                        <Lock size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-[#224191]">Acesso Restrito</h1>
                    <p className="text-slate-500 text-sm mt-1">Dashborad Guetro Leads</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Usuário</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#224191]/20 focus:border-[#224191] outline-none transition-all"
                            placeholder="Seu usuário"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Senha</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#224191]/20 focus:border-[#224191] outline-none transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center font-medium">
                            {error}
                        </div>
                    )}
                    <button
                        type="submit"
                        className="w-full bg-[#224191] text-white py-3 rounded-lg hover:bg-[#1a3375] transition-colors font-medium shadow-lg shadow-blue-900/10 active:scale-[0.98]"
                    >
                        Entrar na Plataforma
                    </button>
                </form>
            </div>
            <div className="absolute bottom-6 text-slate-400 text-xs">
                &copy; 2026 Guetro Seguros
            </div>
        </div>
    );
}
