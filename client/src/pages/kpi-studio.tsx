import { useState, useEffect, useMemo } from 'react';
import type { Lang, KPIEntry, SQDCMCategory, Dept } from '@shared/schema';
import { SQDCM_LABELS, SQDCM_CATEGORIES, DEPARTMENTS } from '@shared/schema';
import { useTranslate } from '@/lib/translations';
import { storage } from '@/lib/storage';
import { BarChart3, Plus, Filter, Trash2, Edit2, X, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

interface KPIStudioProps {
  lang: Lang;
}

export default function KPIStudio({ lang }: KPIStudioProps) {
  const tr = useTranslate(lang);
  const [kpis, setKpis] = useState<KPIEntry[]>([]);
  const [filterCat, setFilterCat] = useState<SQDCMCategory | 'all'>('all');
  const [filterDept, setFilterDept] = useState<Dept | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<KPIEntry>>({});

  useEffect(() => {
    setKpis(storage.getKPIs());
  }, []);

  const filtered = useMemo(() => {
    return kpis.filter(k => {
      if (filterCat !== 'all' && k.category !== filterCat) return false;
      if (filterDept !== 'all' && k.dept !== filterDept) return false;
      return true;
    });
  }, [kpis, filterCat, filterDept]);

  const chartData = useMemo(() => {
    return SQDCM_CATEGORIES.map(cat => {
      const catKPIs = kpis.filter(k => k.category === cat);
      const avgAch = catKPIs.length > 0
        ? catKPIs.reduce((s, k) => s + (k.target !== 0 ? (k.actual / k.target) * 100 : 100), 0) / catKPIs.length
        : 0;
      return {
        name: SQDCM_LABELS[cat].fr,
        value: Math.round(avgAch),
        fill: SQDCM_LABELS[cat].color,
      };
    });
  }, [kpis]);

  const radarData = useMemo(() => {
    return SQDCM_CATEGORIES.map(cat => {
      const catKPIs = kpis.filter(k => k.category === cat);
      const avgAch = catKPIs.length > 0
        ? catKPIs.reduce((s, k) => s + (k.target !== 0 ? (k.actual / k.target) * 100 : 100), 0) / catKPIs.length
        : 0;
      return { subject: SQDCM_LABELS[cat].fr, A: Math.round(avgAch), fullMark: 120 };
    });
  }, [kpis]);

  const handleSave = () => {
    if (!form.name || !form.category || !form.dept) return;
    const entry: KPIEntry = {
      id: editId || `kpi-${Date.now()}`,
      name: form.name || '',
      category: form.category as SQDCMCategory,
      unit: form.unit || '%',
      target: Number(form.target) || 0,
      actual: Number(form.actual) || 0,
      previousMonth: Number(form.previousMonth) || 0,
      dept: form.dept as Dept,
      trend: form.trend || [0],
      date: new Date().toISOString().slice(0, 7),
    };

    let updated: KPIEntry[];
    if (editId) {
      updated = kpis.map(k => k.id === editId ? entry : k);
    } else {
      updated = [...kpis, entry];
    }
    setKpis(updated);
    storage.setKPIs(updated);
    setShowForm(false);
    setEditId(null);
    setForm({});
  };

  const handleDelete = (id: string) => {
    const updated = kpis.filter(k => k.id !== id);
    setKpis(updated);
    storage.setKPIs(updated);
  };

  const handleEdit = (kpi: KPIEntry) => {
    setForm(kpi);
    setEditId(kpi.id);
    setShowForm(true);
  };

  return (
    <div className="space-y-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between">
        <div>
          <h1 data-testid="text-kpi-title" className="text-2xl font-bold text-white">{tr('kpi.title')}</h1>
          <p className="text-sm text-zinc-500 mt-1">{tr('kpi.performance')} SQDCM</p>
        </div>
        <button
          data-testid="button-add-kpi"
          onClick={() => { setShowForm(true); setEditId(null); setForm({}); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
        >
          <Plus size={14} />
          {tr('kpi.add')}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <Filter size={14} className="text-zinc-500" />
        <div className="flex gap-2">
          <button
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1 rounded-lg text-xs transition-colors ${filterCat === 'all' ? 'bg-blue-600/20 text-blue-400' : 'bg-white/5 text-zinc-400 hover:text-zinc-200'}`}
          >
            {tr('common.all')}
          </button>
          {SQDCM_CATEGORIES.map(cat => (
            <button
              key={cat}
              data-testid={`filter-cat-${cat}`}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 rounded-lg text-xs transition-colors ${filterCat === cat ? 'text-white' : 'bg-white/5 text-zinc-400 hover:text-zinc-200'}`}
              style={filterCat === cat ? { backgroundColor: `${SQDCM_LABELS[cat].color}30`, color: SQDCM_LABELS[cat].color } : {}}
            >
              {cat} - {SQDCM_LABELS[cat].fr}
            </button>
          ))}
        </div>
        <select
          data-testid="select-dept"
          value={filterDept}
          onChange={e => setFilterDept(e.target.value as Dept | 'all')}
          className="px-3 py-1 rounded-lg text-xs bg-white/5 text-zinc-300 border border-white/10 outline-none"
        >
          <option value="all">{tr('common.all')} Depts</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Performance par catégorie</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis domain={[0, 120]} tick={{ fill: '#71717a', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Radar SQDCM</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                <PolarRadiusAxis tick={{ fill: '#71717a', fontSize: 9 }} domain={[0, 120]} />
                <Radar name="Performance" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Détail KPIs ({filtered.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left py-2 px-3 text-zinc-500">Cat.</th>
                <th className="text-left py-2 px-3 text-zinc-500">{tr('kpi.name')}</th>
                <th className="text-left py-2 px-3 text-zinc-500">{tr('kpi.dept')}</th>
                <th className="text-right py-2 px-3 text-zinc-500">{tr('kpi.unit')}</th>
                <th className="text-right py-2 px-3 text-zinc-500">{tr('kpi.target')}</th>
                <th className="text-right py-2 px-3 text-zinc-500">{tr('kpi.actual')}</th>
                <th className="text-right py-2 px-3 text-zinc-500">%</th>
                <th className="py-2 px-3 text-zinc-500 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(kpi => {
                const ach = kpi.target !== 0 ? (kpi.actual / kpi.target) * 100 : 100;
                return (
                  <tr key={kpi.id} data-testid={`row-kpi-detail-${kpi.id}`} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded text-[10px] font-bold"
                        style={{ backgroundColor: `${SQDCM_LABELS[kpi.category].color}20`, color: SQDCM_LABELS[kpi.category].color }}>
                        {kpi.category}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-zinc-300">{kpi.name}</td>
                    <td className="py-2 px-3 text-zinc-400">{kpi.dept}</td>
                    <td className="py-2 px-3 text-right text-zinc-400 font-mono">{kpi.unit}</td>
                    <td className="py-2 px-3 text-right text-zinc-400 font-mono">{kpi.target}</td>
                    <td className="py-2 px-3 text-right text-zinc-300 font-mono">{kpi.actual}</td>
                    <td className="py-2 px-3 text-right font-mono">
                      <span className={ach >= 95 ? 'text-emerald-400' : ach >= 80 ? 'text-amber-400' : 'text-red-400'}>
                        {ach.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button data-testid={`button-edit-kpi-${kpi.id}`} onClick={() => handleEdit(kpi)} className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-zinc-200">
                          <Edit2 size={12} />
                        </button>
                        <button data-testid={`button-delete-kpi-${kpi.id}`} onClick={() => handleDelete(kpi.id)} className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-red-400">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowForm(false)}>
          <div className="glass-strong rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{editId ? tr('kpi.edit') : tr('kpi.add')}</h3>
              <button data-testid="button-close-form" onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400">{tr('kpi.name')}</label>
                <input data-testid="input-kpi-name" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400">{tr('kpi.category')}</label>
                  <select data-testid="select-kpi-category" value={form.category || ''} onChange={e => setForm({ ...form, category: e.target.value as SQDCMCategory })}
                    className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                    <option value="">--</option>
                    {SQDCM_CATEGORIES.map(c => <option key={c} value={c}>{c} - {SQDCM_LABELS[c].fr}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400">{tr('kpi.dept')}</label>
                  <select data-testid="select-kpi-dept" value={form.dept || ''} onChange={e => setForm({ ...form, dept: e.target.value as Dept })}
                    className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                    <option value="">--</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-zinc-400">{tr('kpi.unit')}</label>
                  <input data-testid="input-kpi-unit" value={form.unit || ''} onChange={e => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">{tr('kpi.target')}</label>
                  <input data-testid="input-kpi-target" type="number" value={form.target || ''} onChange={e => setForm({ ...form, target: Number(e.target.value) })}
                    className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">{tr('kpi.actual')}</label>
                  <input data-testid="input-kpi-actual" type="number" value={form.actual || ''} onChange={e => setForm({ ...form, actual: Number(e.target.value) })}
                    className="w-full px-3 py-2 mt-1 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button data-testid="button-cancel-kpi" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-white">
                {tr('kpi.cancel')}
              </button>
              <button data-testid="button-save-kpi" onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">
                <Save size={14} />
                {tr('kpi.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
