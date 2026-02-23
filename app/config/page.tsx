'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, RotateCw, Plus, Pencil, X, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

type Tab = 'prompt' | 'settings' | 'corretores';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Setting {
    key: string;
    value: string;
    description: string | null;
}

interface Corretor {
    id: string;
    nome: string;
    email: string;
    whatsapp: string;
    vendedor_id: string;
    foto_url: string | null;
    ativo: boolean;
    ultima_atribuicao: string | null;
    criado_em: string;
}

interface CorretorForm {
    nome: string;
    email: string;
    whatsapp: string;
    vendedor_id: string;
    foto_url: string;
}

const EMPTY_FORM: CorretorForm = { nome: '', email: '', whatsapp: '', vendedor_id: '', foto_url: '' };

// ─── Sub-components ───────────────────────────────────────────────────────────

function PromptTab() {
    const [prompt, setPrompt] = useState('');
    const [waitShort, setWaitShort] = useState(20);
    const [waitLong, setWaitLong] = useState(10);
    const [minPalavras, setMinPalavras] = useState(3);
    const [atualizado_em, setAtualizadoEm] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        fetch('/api/config/prompt')
            .then(r => r.json())
            .then(d => {
                setPrompt(d.prompt ?? '');
                setWaitShort(d.wait_short ?? 20);
                setWaitLong(d.wait_long ?? 10);
                setMinPalavras(d.min_palavras ?? 3);
                setAtualizadoEm(d.atualizado_em ?? null);
            })
            .finally(() => setLoading(false));
    }, []);

    const save = async () => {
        setSaving(true);
        setSaved(false);
        try {
            const res = await fetch('/api/config/prompt', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, wait_short: waitShort, wait_long: waitLong, min_palavras: minPalavras }),
            });
            if (res.ok) {
                setSaved(true);
                setAtualizadoEm(new Date().toISOString());
                setTimeout(() => setSaved(false), 3000);
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-slate-600 text-sm">Carregando...</div>;

    return (
        <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-semibold text-slate-200">Prompt do Bot</h2>
                    {atualizado_em && (
                        <p className="text-xs text-slate-600 mt-0.5">
                            Última atualização: {new Date(atualizado_em).toLocaleString('pt-BR')}
                        </p>
                    )}
                </div>
                <button
                    onClick={save}
                    disabled={saving}
                    className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                        saved
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    )}
                >
                    {saving ? <RotateCw size={15} className="animate-spin" /> : <Save size={15} />}
                    {saved ? 'Salvo!' : 'Salvar'}
                </button>
            </div>

            <div className="flex gap-3">
                {([
                    { label: 'Espera msg curta (s)', hint: 'msg com menos de N palavras', value: waitShort, set: setWaitShort },
                    { label: 'Espera msg longa (s)', hint: 'msg com N palavras ou mais', value: waitLong, set: setWaitLong },
                    { label: 'Min palavras (N)', hint: 'limiar curta vs longa', value: minPalavras, set: setMinPalavras },
                ] as { label: string; hint: string; value: number; set: (v: number) => void }[]).map(f => (
                    <div key={f.label} className="flex-1 bg-[#131929] border border-white/[0.07] rounded-xl p-3">
                        <p className="text-xs font-medium text-slate-400 mb-0.5">{f.label}</p>
                        <p className="text-xs text-slate-600 mb-2">{f.hint}</p>
                        <input
                            type="number"
                            min={1}
                            value={f.value}
                            onChange={e => f.set(Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-sm bg-[#0f172a] border border-white/10 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                        />
                    </div>
                ))}
            </div>

            <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                className="flex-1 w-full font-mono text-sm bg-[#0d1117] text-slate-200 p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500/30 min-h-[500px] border border-white/5"
                spellCheck={false}
                placeholder="Insira o prompt do bot aqui..."
            />
        </div>
    );
}

function SettingsTab() {
    const [settings, setSettings] = useState<Setting[]>([]);
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState<Record<string, boolean>>({});
    const [saved, setSaved] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/config/settings')
            .then(r => r.json())
            .then(d => {
                setSettings(d.settings ?? []);
                const init: Record<string, string> = {};
                (d.settings ?? []).forEach((s: Setting) => { init[s.key] = s.value; });
                setDrafts(init);
            })
            .finally(() => setLoading(false));
    }, []);

    const saveSetting = async (key: string) => {
        setSaving(p => ({ ...p, [key]: true }));
        try {
            const res = await fetch(`/api/config/settings/${key}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ value: drafts[key] }),
            });
            if (res.ok) {
                setSaved(p => ({ ...p, [key]: true }));
                setSettings(prev => prev.map(s => s.key === key ? { ...s, value: drafts[key] } : s));
                setTimeout(() => setSaved(p => ({ ...p, [key]: false })), 2500);
            }
        } finally {
            setSaving(p => ({ ...p, [key]: false }));
        }
    };

    if (loading) return <div className="p-8 text-slate-600 text-sm">Carregando...</div>;

    if (settings.length === 0) {
        return <div className="p-8 text-slate-600 text-sm">Nenhuma configuração encontrada.</div>;
    }

    return (
        <div className="flex flex-col gap-4">
            <h2 className="font-semibold text-slate-200">Configurações do Sistema</h2>
            <div className="flex flex-col gap-3">
                {settings.map(s => {
                    const dirty = drafts[s.key] !== s.value;
                    const isLong = s.value.length > 120;
                    return (
                        <div key={s.key} className="bg-[#131929] border border-white/[0.07] rounded-xl p-4">
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div>
                                    <code className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                                        {s.key}
                                    </code>
                                    {s.description && (
                                        <p className="text-xs text-slate-500 mt-1.5">{s.description}</p>
                                    )}
                                </div>
                                <button
                                    onClick={() => saveSetting(s.key)}
                                    disabled={saving[s.key] || !dirty}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors',
                                        saved[s.key]
                                            ? 'bg-emerald-600 text-white'
                                            : dirty
                                                ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                                                : 'bg-white/5 text-slate-600 cursor-not-allowed'
                                    )}
                                >
                                    {saving[s.key]
                                        ? <RotateCw size={12} className="animate-spin" />
                                        : saved[s.key] ? <Check size={12} /> : <Save size={12} />}
                                    {saved[s.key] ? 'Salvo' : 'Salvar'}
                                </button>
                            </div>
                            {isLong ? (
                                <textarea
                                    value={drafts[s.key] ?? ''}
                                    onChange={e => setDrafts(p => ({ ...p, [s.key]: e.target.value }))}
                                    rows={4}
                                    className="w-full text-sm bg-[#0f172a] border border-white/[0.07] text-slate-200 rounded-lg px-3 py-2 resize-y focus:outline-none focus:ring-1 focus:ring-indigo-500/30 font-mono placeholder:text-slate-600"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={drafts[s.key] ?? ''}
                                    onChange={e => setDrafts(p => ({ ...p, [s.key]: e.target.value }))}
                                    className="w-full text-sm bg-[#0f172a] border border-white/[0.07] text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 placeholder:text-slate-600"
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function CorretoresTab() {
    const [corretores, setCorretores] = useState<Corretor[]>([]);
    const [loading, setLoading] = useState(true);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Corretor | null>(null);
    const [form, setForm] = useState<CorretorForm>(EMPTY_FORM);
    const [formError, setFormError] = useState('');
    const [formSaving, setFormSaving] = useState(false);

    const load = () => {
        setLoading(true);
        fetch('/api/corretores')
            .then(r => r.json())
            .then(d => setCorretores(d.corretores ?? []))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const openNew = () => {
        setEditTarget(null);
        setForm(EMPTY_FORM);
        setFormError('');
        setFormOpen(true);
    };

    const openEdit = (c: Corretor) => {
        setEditTarget(c);
        setForm({ nome: c.nome, email: c.email, whatsapp: c.whatsapp, vendedor_id: c.vendedor_id, foto_url: c.foto_url ?? '' });
        setFormError('');
        setFormOpen(true);
    };

    const closeForm = () => { setFormOpen(false); setEditTarget(null); };

    const toggleAtivo = async (c: Corretor) => {
        setTogglingId(c.id);
        try {
            const res = await fetch(`/api/corretores/${c.id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ativo: !c.ativo }),
            });
            if (res.ok) {
                setCorretores(prev => prev.map(x => x.id === c.id ? { ...x, ativo: !c.ativo } : x));
            }
        } finally {
            setTogglingId(null);
        }
    };

    const submitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        setFormSaving(true);
        try {
            const payload = {
                nome: form.nome.trim(),
                email: form.email.trim(),
                whatsapp: form.whatsapp.trim(),
                vendedor_id: form.vendedor_id.trim(),
                foto_url: form.foto_url.trim() || null,
            };
            const url = editTarget ? `/api/corretores/${editTarget.id}` : '/api/corretores';
            const method = editTarget ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setFormError(data.error ?? 'Erro ao salvar.');
                return;
            }
            load();
            closeForm();
        } finally {
            setFormSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-200">Corretores</h2>
                <button
                    onClick={openNew}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-500 transition-colors"
                >
                    <Plus size={15} /> Novo Corretor
                </button>
            </div>

            {loading ? (
                <div className="text-slate-600 text-sm">Carregando...</div>
            ) : (
                <div className="bg-[#131929] border border-white/[0.07] rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-[#0f172a] border-b border-white/[0.07]">
                            <tr>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Nome</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Email</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">WhatsApp</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Vendedor ID</th>
                                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ativo</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04]">
                            {corretores.map(c => (
                                <tr key={c.id} className="hover:bg-white/[0.03] transition-colors">
                                    <td className="px-4 py-3 font-medium text-slate-200">{c.nome}</td>
                                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{c.email}</td>
                                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{c.whatsapp}</td>
                                    <td className="px-4 py-3 text-slate-500 hidden lg:table-cell">
                                        <code className="text-xs bg-white/5 px-1.5 py-0.5 rounded text-slate-400">{c.vendedor_id}</code>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <button
                                            onClick={() => toggleAtivo(c)}
                                            disabled={togglingId === c.id}
                                            className={cn(
                                                'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none',
                                                c.ativo ? 'bg-emerald-500' : 'bg-white/10',
                                                togglingId === c.id && 'opacity-50'
                                            )}
                                            title={c.ativo ? 'Desativar' : 'Ativar'}
                                        >
                                            <span className={cn(
                                                'inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform',
                                                c.ativo ? 'translate-x-4' : 'translate-x-1'
                                            )} />
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            onClick={() => openEdit(c)}
                                            className="p-1.5 text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-md transition-colors"
                                            title="Editar"
                                        >
                                            <Pencil size={15} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {corretores.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-600">
                                        Nenhum corretor cadastrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Form Modal */}
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="bg-[#131929] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
                            <h3 className="font-bold text-slate-100">
                                {editTarget ? 'Editar Corretor' : 'Novo Corretor'}
                            </h3>
                            <button onClick={closeForm} className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-lg transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={submitForm} className="p-5 flex flex-col gap-4">
                            <Field label="Nome *" value={form.nome} onChange={v => setForm(p => ({ ...p, nome: v }))} placeholder="João Silva" />
                            <Field label="Email *" type="email" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="joao@guetro.com.br" />
                            <Field
                                label="WhatsApp * (somente dígitos)"
                                value={form.whatsapp}
                                onChange={v => setForm(p => ({ ...p, whatsapp: v.replace(/\D/g, '') }))}
                                placeholder="5511999887766"
                                inputMode="numeric"
                            />
                            <Field label="Vendedor ID *" value={form.vendedor_id} onChange={v => setForm(p => ({ ...p, vendedor_id: v }))} placeholder="ID no Painel do Corretor" />
                            <Field label="URL da Foto" value={form.foto_url} onChange={v => setForm(p => ({ ...p, foto_url: v }))} placeholder="https://..." />
                            {formError && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">{formError}</div>
                            )}
                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={closeForm} className="flex-1 py-2.5 border border-white/10 text-slate-400 rounded-lg text-sm font-medium hover:bg-white/5 transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={formSaving} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2">
                                    {formSaving && <RotateCw size={14} className="animate-spin" />}
                                    {editTarget ? 'Salvar alterações' : 'Cadastrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function Field({ label, value, onChange, placeholder, type = 'text', inputMode }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    type?: string;
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}) {
    return (
        <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                inputMode={inputMode}
                className="w-full px-3 py-2.5 text-sm bg-[#0f172a] border border-white/10 text-slate-200 rounded-lg placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-500/40 transition-all"
            />
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string }[] = [
    { id: 'prompt', label: 'Prompt do Bot' },
    { id: 'settings', label: 'Configurações' },
    { id: 'corretores', label: 'Corretores' },
];

export default function ConfigPage() {
    const [tab, setTab] = useState<Tab>('prompt');

    return (
        <div className="min-h-screen bg-[#0d1117] flex flex-col">
            {/* Header */}
            <div className="bg-[#0f172a] border-b border-white/5 px-6 py-3.5 flex items-center gap-4">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition-colors"
                >
                    <ArrowLeft size={15} /> Voltar
                </Link>
                <div className="h-4 w-px bg-white/10" />
                <h1 className="font-semibold text-indigo-400 text-sm">Configurações — Guetro</h1>
            </div>

            {/* Tabs */}
            <div className="bg-[#0f172a] border-b border-white/5 px-6">
                <div className="flex gap-1">
                    {TABS.map(t => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={cn(
                                'px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                                tab === t.id
                                    ? 'border-indigo-500 text-indigo-400'
                                    : 'border-transparent text-slate-600 hover:text-slate-300'
                            )}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 max-w-4xl w-full mx-auto">
                {tab === 'prompt' && <PromptTab />}
                {tab === 'settings' && <SettingsTab />}
                {tab === 'corretores' && <CorretoresTab />}
            </div>
        </div>
    );
}
