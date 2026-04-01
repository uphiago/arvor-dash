'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, RotateCw, Plus, Pencil, Trash2, X, Check, User, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Skeleton } from '../../components/ui/skeleton';

type Tab = 'prompt' | 'settings' | 'corretores';

// ─── Types ────────────────────────────────────────────────────────────────────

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
const isHiddenSetting = (key: string) => key.toLowerCase().includes('evolution');

// ─── Shared primitives ────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder, type = 'text', inputMode, error, inlineError, shake }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    type?: string;
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
    error?: string;
    inlineError?: string;
    shake?: boolean;
}) {
    const hasError = !!(error || inlineError);
    return (
        <div>
            <div className="flex items-center gap-1.5 mb-1.5">
                <label className="text-xs font-medium text-slate-400">{label}</label>
                {inlineError && <span className="text-[10px] text-red-400 font-medium">{inlineError}</span>}
            </div>
            <div className={cn(shake && 'shake')}>
                <input
                    type={type}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    inputMode={inputMode}
                    className={cn(
                        'w-full px-3 py-2.5 text-sm bg-slate-900 border text-slate-200 rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all',
                        hasError
                            ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500/50'
                            : 'border-slate-700 focus:ring-teal-400/30 focus:border-teal-400/30'
                    )}
                />
            </div>
        </div>
    );
}

function Stepper({ label, hint, value, onChange, unit = '', min = 1, max = 300 }: {
    label: string;
    hint: string;
    value: number;
    onChange: (v: number) => void;
    unit?: string;
    min?: number;
    max?: number;
}) {
    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-3.5 md:p-4 min-w-0">
            <p className="text-xs font-semibold text-slate-300 mb-0.5">{label}</p>
            <p className="text-[11px] text-slate-500 mb-4 leading-snug">{hint}</p>
            <div className="flex items-center justify-between gap-2">
                <button
                    type="button"
                    onClick={() => onChange(Math.max(min, value - 1))}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/[0.08] text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors text-base font-semibold select-none"
                >−</button>
                <span className="text-xl font-bold text-slate-100 tabular-nums">
                    {value}
                    {unit && <span className="text-xs font-normal text-slate-500 ml-0.5">{unit}</span>}
                </span>
                <button
                    type="button"
                    onClick={() => onChange(Math.min(max, value + 1))}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/[0.08] text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors text-base font-semibold select-none"
                >+</button>
            </div>
        </div>
    );
}

function Avatar({ nome, foto_url, size = 'md' }: { nome: string; foto_url?: string | null; size?: 'sm' | 'md' }) {
    const initials = nome.trim().split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
    const cls = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
    return (
        <div className={cn('rounded-full overflow-hidden bg-teal-400/20 border border-white/[0.08] flex items-center justify-center font-semibold text-teal-300 shrink-0', cls)}>
            {foto_url
                ? <img src={foto_url} alt={nome} className="w-full h-full object-cover" onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                : initials
            }
        </div>
    );
}

function ConfigSkeletonRows({ rows = 3 }: { rows?: number }) {
    return (
        <div className="flex flex-col gap-3">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="bg-slate-900 border border-slate-700 rounded-xl p-4">
                    <Skeleton className="h-4 w-36 bg-slate-800 mb-3" />
                    <Skeleton className="h-10 w-full bg-slate-800 rounded-lg" />
                </div>
            ))}
        </div>
    );
}

// ─── PromptTab ────────────────────────────────────────────────────────────────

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

    if (loading) {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-40 bg-slate-800" />
                    <Skeleton className="h-9 w-24 bg-slate-800 rounded-lg" />
                </div>
                <Skeleton className="h-[360px] w-full bg-slate-800 rounded-xl" />
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    <Skeleton className="h-28 w-full bg-slate-800 rounded-xl" />
                    <Skeleton className="h-28 w-full bg-slate-800 rounded-xl" />
                    <Skeleton className="h-28 w-full bg-slate-800 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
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
                        'shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        saved ? 'bg-teal-700 text-white' : 'bg-teal-700 text-white hover:bg-teal-600'
                    )}
                >
                    {saving ? <RotateCw size={13} className="animate-spin" /> : saved ? <Check size={13} /> : <Save size={13} />}
                    {saved ? 'Salvo!' : 'Salvar'}
                </button>
            </div>

            <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                className="flex-1 w-full font-mono text-sm bg-slate-900 text-slate-200 p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-teal-400/30 min-h-[420px] border border-slate-700"
                spellCheck={false}
                placeholder="Insira o prompt do bot aqui..."
            />

            <div>
                <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Temporização do buffer</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    <Stepper label="Msg curta" hint="msg com menos de N palavras" value={waitShort} onChange={setWaitShort} unit="s" />
                    <Stepper label="Msg longa" hint="msg com N palavras ou mais" value={waitLong} onChange={setWaitLong} unit="s" />
                    <Stepper label="Min palavras" hint="limiar curta vs longa" value={minPalavras} onChange={setMinPalavras} max={50} />
                </div>
            </div>
        </div>
    );
}

// ─── PainelProdutosEditor ─────────────────────────────────────────────────────

const OPERADORAS = [
    { key: 'sulamerica', label: 'SulAmérica' },
    { key: 'amil',       label: 'Amil' },
    { key: 'porto',      label: 'Porto Seguro' },
    { key: 'default',    label: 'Padrão (fallback)' },
];

function PainelProdutosEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const parsed: Record<string, string> = (() => { try { return JSON.parse(value || '{}'); } catch { return {}; } })();

    const handleChange = (operadora: string, id: string) => {
        const next = { ...parsed, [operadora]: id };
        onChange(JSON.stringify(next));
    };

    return (
        <div className="flex flex-col gap-2.5">
            {OPERADORAS.map(op => (
                <div key={op.key} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-slate-400 w-28 shrink-0">{op.label}</span>
                    <input
                        type="text"
                        value={parsed[op.key] ?? ''}
                        onChange={e => handleChange(op.key, e.target.value)}
                        placeholder="UUID do produto"
                        className="flex-1 text-sm bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-400/30 font-mono placeholder:text-slate-600"
                    />
                </div>
            ))}
        </div>
    );
}

// ─── SettingsTab ──────────────────────────────────────────────────────────────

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
                const visibleSettings = (d.settings ?? []).filter((s: Setting) => !isHiddenSetting(s.key));
                setSettings(visibleSettings);
                const init: Record<string, string> = {};
                visibleSettings.forEach((s: Setting) => { init[s.key] = s.value; });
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

    if (loading) return <ConfigSkeletonRows rows={4} />;
    if (settings.length === 0) return <div className="p-8 text-slate-600 text-sm">Nenhuma configuração encontrada.</div>;

    return (
        <div className="flex flex-col gap-4">
            <h2 className="font-semibold text-slate-200">Configurações do Sistema</h2>
            <div className="flex flex-col gap-3">
                {settings.map(s => {
                    const normalize = (v: string) => { try { return JSON.stringify(JSON.parse(v)); } catch { return v; } };
                    const dirty = normalize(drafts[s.key]) !== normalize(s.value);
                    const isLong = Math.max(s.value?.length ?? 0, drafts[s.key]?.length ?? 0) > 120;
                    return (
                        <div key={s.key} className="bg-slate-900 border border-slate-700 rounded-xl p-4">
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="min-w-0">
                                    <code className="text-xs font-bold text-teal-400 bg-teal-400/10 border border-teal-400/20 px-1.5 py-0.5 rounded">
                                        {s.key}
                                    </code>
                                    {s.description && (
                                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{s.description}</p>
                                    )}
                                </div>
                                <button
                                    onClick={() => saveSetting(s.key)}
                                    disabled={saving[s.key] || !dirty}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors',
                                        saved[s.key]
                                            ? 'bg-teal-700 text-white'
                                            : dirty
                                                ? 'bg-teal-700 text-white hover:bg-teal-600'
                                                : 'bg-white/[0.04] text-slate-600 cursor-not-allowed'
                                    )}
                                >
                                    {saving[s.key] ? <RotateCw size={12} className="animate-spin" /> : saved[s.key] ? <Check size={12} /> : <Save size={12} />}
                                    {saved[s.key] ? 'Salvo' : 'Salvar'}
                                </button>
                            </div>
                            {s.key === 'painel_produtos' ? (
                                <PainelProdutosEditor
                                    value={drafts[s.key] ?? '{}'}
                                    onChange={v => setDrafts(p => ({ ...p, [s.key]: v }))}
                                />
                            ) : isLong ? (
                                <textarea
                                    value={drafts[s.key] ?? ''}
                                    onChange={e => setDrafts(p => ({ ...p, [s.key]: e.target.value }))}
                                    rows={4}
                                    className="w-full text-sm bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 resize-y focus:outline-none focus:ring-1 focus:ring-teal-400/30 font-mono placeholder:text-slate-600"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={drafts[s.key] ?? ''}
                                    onChange={e => setDrafts(p => ({ ...p, [s.key]: e.target.value }))}
                                    className="w-full text-sm bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-400/30"
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── CorretoresTab ────────────────────────────────────────────────────────────

function CorretoresTab() {
    const [corretores, setCorretores] = useState<Corretor[]>([]);
    const [loading, setLoading] = useState(true);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Corretor | null>(null);
    const [form, setForm] = useState<CorretorForm>(EMPTY_FORM);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});
    const [shakingFields, setShakingFields] = useState<Record<string, boolean>>({});
    const [formSaving, setFormSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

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
        setFieldErrors({});
        setInlineErrors({});
        setConfirmDelete(false);
        setFormOpen(true);
    };

    const openEdit = (c: Corretor) => {
        setEditTarget(c);
        setForm({ nome: c.nome, email: c.email, whatsapp: c.whatsapp, vendedor_id: c.vendedor_id, foto_url: c.foto_url ?? '' });
        setFieldErrors({});
        setInlineErrors({});
        setConfirmDelete(false);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditTarget(null);
        setFieldErrors({});
        setInlineErrors({});
        setConfirmDelete(false);
    };

    const handleDelete = async () => {
        if (!editTarget) return;
        setDeleting(true);
        try {
            const res = await fetch(`/api/corretores/${editTarget.id}`, { method: 'DELETE' });
            if (res.ok) {
                load();
                closeForm();
            } else {
                const data = await res.json();
                setInlineErrors({ nome: typeof data.error === 'string' ? data.error : 'Erro ao remover.' });
                setConfirmDelete(false);
            }
        } finally {
            setDeleting(false);
        }
    };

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
        setInlineErrors({});

        const errors: Record<string, string> = {};
        if (!form.nome.trim()) errors.nome = 'Obrigatório.';
        if (!form.email.trim() || !form.email.includes('@')) errors.email = 'Email inválido.';
        if (!form.whatsapp.trim()) errors.whatsapp = 'Obrigatório.';
        else if (!/^\d{10,20}$/.test(form.whatsapp.trim())) errors.whatsapp = 'Somente dígitos (10–20).';
        if (!form.vendedor_id.trim()) errors.vendedor_id = 'Obrigatório.';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            const shaking = Object.keys(errors).reduce<Record<string, boolean>>((acc, k) => { acc[k] = true; return acc; }, {});
            setShakingFields(shaking);
            setTimeout(() => setShakingFields({}), 400);
            return;
        }
        setFieldErrors({});

        // Checagem client-side de vendedor_id duplicado
        const vidTrimmed = form.vendedor_id.trim();
        if (corretores.some(c => c.vendedor_id === vidTrimmed && (!editTarget || c.id !== editTarget.id))) {
            setInlineErrors({ vendedor_id: 'já em uso' });
            setShakingFields({ vendedor_id: true });
            setTimeout(() => setShakingFields({}), 400);
            return;
        }

        setFormSaving(true);
        try {
            const payload = {
                nome: form.nome.trim(),
                email: form.email.trim(),
                whatsapp: form.whatsapp.trim(),
                vendedor_id: vidTrimmed,
                foto_url: form.foto_url.trim() || null,
            };
            const url = editTarget ? `/api/corretores/${editTarget.id}` : '/api/corretores';
            const method = editTarget ? 'PUT' : 'POST';
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            const data = await res.json();
            if (!res.ok) {
                if (res.status === 409) {
                    setInlineErrors({ email: 'já cadastrado' });
                    setShakingFields({ email: true });
                    setTimeout(() => setShakingFields({}), 400);
                } else {
                    setInlineErrors({ nome: typeof data.error === 'string' ? data.error : 'Erro ao salvar.' });
                }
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <h2 className="font-semibold text-slate-200">Corretores</h2>
                <button
                    onClick={openNew}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-600 transition-colors"
                >
                    <Plus size={15} /> Novo Corretor
                </button>
            </div>

            {loading ? (
                <ConfigSkeletonRows rows={3} />
            ) : (
                <>
                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden hidden md:block">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-900 border-b border-slate-700">
                            <tr>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Corretor</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">WhatsApp</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Vendedor ID</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 w-10" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04]">
                            {corretores.map(c => (
                                <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <Avatar nome={c.nome} foto_url={c.foto_url} size="sm" />
                                            <div className="min-w-0">
                                                <p className="font-medium text-slate-200 truncate">{c.nome}</p>
                                                <p className="text-xs text-slate-500 truncate">{c.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-500 text-xs hidden md:table-cell">{c.whatsapp}</td>
                                    <td className="px-4 py-3 hidden lg:table-cell">
                                        <code className="text-xs bg-white/5 px-1.5 py-0.5 rounded text-slate-500">{c.vendedor_id}</code>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => toggleAtivo(c)}
                                            disabled={togglingId === c.id}
                                            className={cn(
                                                'flex items-center justify-center gap-1.5 w-20 py-1 rounded-lg text-xs font-semibold border transition-all',
                                                c.ativo
                                                    ? 'bg-teal-400/10 text-teal-400 border-teal-400/20 hover:bg-teal-400/20'
                                                    : 'bg-white/[0.04] text-slate-500 border-white/[0.08] hover:bg-white/[0.08]',
                                                togglingId === c.id && 'opacity-40 cursor-not-allowed'
                                            )}
                                        >
                                            <span className={cn('w-1.5 h-1.5 rounded-full', c.ativo ? 'bg-teal-400' : 'bg-slate-600')} />
                                            {togglingId === c.id ? '...' : c.ativo ? 'Ativo' : 'Inativo'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            onClick={() => openEdit(c)}
                                            className="p-1.5 text-slate-600 hover:text-teal-400 hover:bg-teal-400/10 rounded-md transition-colors"
                                            title="Editar"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {corretores.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-slate-600">
                                        Nenhum corretor cadastrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="md:hidden flex flex-col gap-2.5">
                    {corretores.map((c) => (
                        <div key={c.id} className="bg-slate-900 border border-slate-700 rounded-xl p-3">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <Avatar nome={c.nome} foto_url={c.foto_url} size="sm" />
                                    <div className="min-w-0">
                                        <p className="font-medium text-slate-200 leading-tight break-words">{c.nome}</p>
                                        <p className="text-xs text-slate-500 break-all mt-0.5">{c.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => openEdit(c)}
                                    className="p-2 text-slate-400 hover:text-teal-300 hover:bg-teal-400/10 rounded-md transition-colors shrink-0"
                                    title="Editar"
                                >
                                    <Pencil size={16} />
                                </button>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs">
                                <div className="text-slate-400 break-all"><span className="text-slate-500">WhatsApp:</span> {c.whatsapp}</div>
                                <div className="text-slate-400 break-all"><span className="text-slate-500">Vendedor ID:</span> {c.vendedor_id}</div>
                            </div>
                            <div className="mt-3">
                                <button
                                    onClick={() => toggleAtivo(c)}
                                    disabled={togglingId === c.id}
                                    className={cn(
                                        'flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-xs font-semibold border transition-all',
                                        c.ativo
                                            ? 'bg-teal-400/10 text-teal-400 border-teal-400/20 hover:bg-teal-400/20'
                                            : 'bg-white/[0.04] text-slate-500 border-white/[0.08] hover:bg-white/[0.08]',
                                        togglingId === c.id && 'opacity-40 cursor-not-allowed'
                                    )}
                                >
                                    <span className={cn('w-1.5 h-1.5 rounded-full', c.ativo ? 'bg-teal-400' : 'bg-slate-600')} />
                                    {togglingId === c.id ? 'Atualizando...' : c.ativo ? 'Ativo' : 'Inativo'}
                                </button>
                            </div>
                        </div>
                    ))}
                    {corretores.length === 0 && (
                        <div className="px-4 py-10 text-center text-slate-600 bg-slate-900 border border-slate-700 rounded-xl">
                            Nenhum corretor cadastrado.
                        </div>
                    )}
                </div>
                </>
            )}

            {/* Modal */}
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
                            <h3 className="font-bold text-slate-100">{editTarget ? 'Editar Corretor' : 'Novo Corretor'}</h3>
                            <div className="flex items-center gap-1">
                                {editTarget && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDelete(true)}
                                        className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                        title="Remover corretor"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                                <button onClick={closeForm} className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-white/5 rounded-lg transition-colors">
                                    <X size={17} />
                                </button>
                            </div>
                        </div>
                        <form onSubmit={submitForm} className="p-5 flex flex-col gap-4">
                            {/* Avatar preview + nome */}
                            <div className="flex items-center gap-3">
                                <div className="w-14 h-14 rounded-full overflow-hidden bg-teal-400/10 border border-slate-700 flex items-center justify-center text-lg font-bold text-teal-300 shrink-0">
                                    {form.foto_url
                                        ? <img src={form.foto_url} alt="" className="w-full h-full object-cover" onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                                        : (form.nome.charAt(0)?.toUpperCase() || <User size={20} className="text-teal-400/50" />)
                                    }
                                </div>
                                <div className="flex-1">
                                    <Field
                                        label="Nome *"
                                        value={form.nome}
                                        onChange={v => { setForm(p => ({ ...p, nome: v })); setFieldErrors(p => ({ ...p, nome: '' })); setInlineErrors(p => ({ ...p, nome: '' })); }}
                                        placeholder="João Silva"
                                        error={fieldErrors.nome}
                                        inlineError={inlineErrors.nome}
                                        shake={shakingFields.nome}
                                    />
                                </div>
                            </div>

                            <Field
                                label="Email *"
                                type="email"
                                value={form.email}
                                onChange={v => { setForm(p => ({ ...p, email: v })); setFieldErrors(p => ({ ...p, email: '' })); setInlineErrors(p => ({ ...p, email: '' })); }}
                                placeholder="dimitricontro@arvorin.com.br"
                                error={fieldErrors.email}
                                inlineError={inlineErrors.email}
                                shake={shakingFields.email}
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <Field
                                    label="WhatsApp *"
                                    value={form.whatsapp}
                                    onChange={v => { setForm(p => ({ ...p, whatsapp: v.replace(/\D/g, '') })); setFieldErrors(p => ({ ...p, whatsapp: '' })); }}
                                    placeholder="5511999887766"
                                    inputMode="numeric"
                                    error={fieldErrors.whatsapp}
                                    shake={shakingFields.whatsapp}
                                />
                                <Field
                                    label="Vendedor ID *"
                                    value={form.vendedor_id}
                                    onChange={v => { setForm(p => ({ ...p, vendedor_id: v })); setFieldErrors(p => ({ ...p, vendedor_id: '' })); setInlineErrors(p => ({ ...p, vendedor_id: '' })); }}
                                    placeholder="UUID do Painel"
                                    error={fieldErrors.vendedor_id}
                                    inlineError={inlineErrors.vendedor_id}
                                    shake={shakingFields.vendedor_id}
                                />
                            </div>

                            <Field label="URL da Foto" value={form.foto_url} onChange={v => setForm(p => ({ ...p, foto_url: v }))} placeholder="https://..." />

                            {confirmDelete ? (
                                <div className="flex gap-3 pt-1">
                                    <button type="button" onClick={() => setConfirmDelete(false)} className="flex-1 py-2.5 border border-slate-700 text-slate-400 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
                                        Manter
                                    </button>
                                    <button type="button" onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                                        {deleting && <RotateCw size={14} className="animate-spin" />}
                                        Remover
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-3 pt-1">
                                    <button type="button" onClick={closeForm} className="flex-1 py-2.5 border border-slate-700 text-slate-400 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
                                        Cancelar
                                    </button>
                                    <button type="submit" disabled={formSaving} className="flex-1 py-2.5 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-600 transition-colors flex items-center justify-center gap-2">
                                        {formSaving && <RotateCw size={14} className="animate-spin" />}
                                        {editTarget ? 'Salvar' : 'Cadastrar'}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}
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
    const [loggingOut, setLoggingOut] = useState(false);
    const router = useRouter();

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
            router.refresh();
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <div className="h-full min-h-full bg-slate-950 flex flex-col overflow-y-auto select-none">
            <div className="bg-slate-950 border-b border-slate-800 px-4 sm:px-6 py-3.5 flex items-center gap-3 sm:gap-4">
                <Link
                    href="/"
                    className="select-none flex items-center gap-2 text-slate-500 hover:text-teal-400 text-sm font-medium transition-colors"
                >
                    <ArrowLeft size={15} /> Voltar
                </Link>
                <div className="h-4 w-px bg-white/10" />
                <h1 className="font-semibold text-slate-300 text-sm truncate">Configurações — Arvor</h1>
                <div className="ml-auto" />
                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="select-none inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-colors disabled:opacity-60"
                    title="Sair"
                >
                    {loggingOut ? <RotateCw size={13} className="animate-spin" /> : <LogOut size={13} />}
                    Sair
                </button>
            </div>

            <div className="bg-slate-950 border-b border-slate-800 px-2 sm:px-6">
                <div className="flex gap-1 overflow-x-auto">
                    {TABS.map(t => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={cn(
                                'select-none px-3 sm:px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                                tab === t.id
                                    ? 'border-teal-400 text-teal-400'
                                    : 'border-transparent text-slate-500 hover:text-slate-300'
                            )}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 p-3 sm:p-6 max-w-4xl w-full mx-auto">
                {tab === 'prompt' && <PromptTab />}
                {tab === 'settings' && <SettingsTab />}
                {tab === 'corretores' && <CorretoresTab />}
            </div>
        </div>
    );
}
