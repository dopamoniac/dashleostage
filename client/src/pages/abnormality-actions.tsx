import { useState, useEffect } from 'react';
import type { Lang, Action, Abnormality, SQDCMCategory, Dept, Priority, Status } from '@shared/schema';
import { SQDCM_LABELS, SQDCM_CATEGORIES, DEPARTMENTS } from '@shared/schema';
import { useTranslate } from '@/lib/translations';
import { storage } from '@/lib/storage';
import { AlertTriangle, Plus, X, Save, CheckCircle, Clock, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';

interface AbnormalityActionsProps {
  lang: Lang;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/20',
  high: 'bg-amber-500/20 text-amber-400 border-amber-500/20',
  medium: 'bg-blue-500/20 text-blue-400 border-blue-500/20',
  low: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/20',
};

const ABN_STATUS_CONFIG: Record<string, { color: string; icon: typeof AlertCircle }> = {
  open: { color: 'text-red-400', icon: AlertCircle },
  investigating: { color: 'text-amber-400', icon: Clock },
  contained: { color: 'text-blue-400', icon: CheckCircle },
  closed: { color: 'text-emerald-400', icon: CheckCircle },
};

export default function AbnormalityActions({ lang }: AbnormalityActionsProps) {
  const tr = useTranslate(lang);
  const [tab, setTab] = useState<'abnormalities' | 'actions'>('abnormalities');
  const [abnormalities, setAbnormalities] = useState<Abnormality[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [showAbnForm, setShowAbnForm] = useState(false);
  const [showActForm, setShowActForm] = useState(false);
  const [abnForm, setAbnForm] = useState<Partial<Abnormality>>({});
  const [actForm, setActForm] = useState<Partial<Action>>({});
  const [expandedAbn, setExpandedAbn] = useState<string | null>(null);

  useEffect(() => {
    setAbnormalities(storage.getAbnormalities());
    setActions(storage.getActions());
  }, []);

  const saveAbn = () => {
    if (!abnForm.title || !abnForm.category || !abnForm.dept) return;
    const entry: Abnormality = {
      id: `abn-${Date.now()}`,
      title: abnForm.title || '',
      description: abnForm.description || '',
      category: abnForm.category as SQDCMCategory,
      dept: abnForm.dept as Dept,
      detectedBy: abnForm.detectedBy || '',
      detectedDate: new Date().toISOString().slice(0, 10),
      severity: (abnForm.severity || 'medium') as Priority,
      status: 'open',
      linkedActions: [],
    };
    const updated = [...abnormalities, entry];
    setAbnormalities(updated);
    storage.setAbnormalities(updated);
    setShowAbnForm(false);
    setAbnForm({});
  };

  const saveAct = () => {
    if (!actForm.title || !actForm.category || !actForm.dept) return;
    const entry: Action = {
      id: `act-${Date.now()}`,
      title: actForm.title || '',
      description: actForm.description || '',
      category: actForm.category as SQDCMCategory,
      dept: actForm.dept as Dept,
      owner: actForm.owner || '',
      dueDate: actForm.dueDate || '',
      status: 'not-started',
      priority: (actForm.priority || 'medium') as Priority,
      progress: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [...actions, entry];
    setActions(updated);
    storage.setActions(updated);
    setShowActForm(false);
    setActForm({});
  };

  const updateAbnStatus = (id: string, status: Abnormality['status']) => {
    const updated = abnormalities.map(a => a.id === id ? { ...a, status } : a);
    setAbnormalities(updated);
    storage.setAbnormalities(updated);
  };

  const updateActStatus = (id: string, status: Status) => {
    const updated = actions.map(a => a.id === id ? { ...a, status } : a);
    setActions(updated);
    storage.setActions(updated);
  };

  const updateActProgress = (id: string, progress: number) => {
    const updated = actions.map(a => a.id === id ? { ...a, progress, status: progress >= 100 ? 'completed' as Status : a.status } : a);
    setActions(updated);
    storage.setActions(updated);
  };

  return (
    <div className="space-y-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between">
        <div>
          <h1 data-testid="text-abn-title" className="text-2xl font-bold text-white">{tr('abnormality.title')}</h1>
        </div>
        <div className="flex gap-2">
          <button data-testid="button-add-abnormality" onClick={() => setShowAbnForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-lg text-sm transition-colors">
            <AlertTriangle size={14} />
            {tr('abnormality.add')}
          </button>
          <button data-testid="button-add-action" onClick={() => setShowActForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
            <Plus size={14} />
            {tr('action.add')}
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('abnormalities')}
          className={`px-4 py-2 rounded-lg text-sm transition-colors ${tab === 'abnormalities' ? 'bg-red-600/20 text-red-400 border border-red-500/20' : 'bg-white/5 text-zinc-400'}`}>
          <span className="flex items-center gap-2">
            <AlertTriangle size={14} />
            {tr('warroom.abnormalities')} ({abnormalities.filter(a => a.status !== 'closed').length})
          </span>
        </button>
        <button onClick={() => setTab('actions')}
          className={`px-4 py-2 rounded-lg text-sm transition-colors ${tab === 'actions' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' : 'bg-white/5 text-zinc-400'}`}>
          <span className="flex items-center gap-2">
            <CheckCircle size={14} />
            {tr('warroom.actions')} ({actions.filter(a => a.status !== 'completed').length})
          </span>
        </button>
      </div>

      {tab === 'abnormalities' && (
        <div className="grid grid-cols-4 gap-3 mb-4">
          {(['open', 'investigating', 'contained', 'closed'] as const).map(s => {
            const cfg = ABN_STATUS_CONFIG[s];
            const Icon = cfg.icon;
            const count = abnormalities.filter(a => a.status === s).length;
            return (
              <div key={s} className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} className={cfg.color} />
                  <span className={`text-xs uppercase tracking-wider ${cfg.color}`}>{tr(`abnormality.${s}`)}</span>
                </div>
                <div className="text-2xl font-bold text-white font-mono">{count}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'abnormalities' ? (
        <div className="space-y-3">
          {abnormalities.map(abn => {
            const cfg = ABN_STATUS_CONFIG[abn.status];
            const isExpanded = expandedAbn === abn.id;
            return (
              <div key={abn.id} data-testid={`card-abn-${abn.id}`} className="glass rounded-xl overflow-hidden">
                <div className="p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedAbn(isExpanded ? null : abn.id)}>
                  <div className="flex items-center gap-3">
                    {isExpanded ? <ChevronDown size={14} className="text-zinc-500" /> : <ChevronRight size={14} className="text-zinc-500" />}
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded text-[10px] font-bold"
                      style={{ backgroundColor: `${SQDCM_LABELS[abn.category].color}20`, color: SQDCM_LABELS[abn.category].color }}>
                      {abn.category}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm text-zinc-200">{abn.title}</p>
                      <p className="text-[10px] text-zinc-500">{abn.dept} • {abn.detectedBy} • {abn.detectedDate}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] border ${PRIORITY_COLORS[abn.severity]}`}>
                      {tr(`priority.${abn.severity}`)}
                    </span>
                    <select value={abn.status} onChange={e => { e.stopPropagation(); updateAbnStatus(abn.id, e.target.value as Abnormality['status']); }}
                      className={`px-2 py-1 rounded text-xs bg-transparent border border-white/10 ${cfg.color} outline-none`}
                      onClick={e => e.stopPropagation()}>
                      <option value="open">Open</option>
                      <option value="investigating">Investigating</option>
                      <option value="contained">Contained</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-white/5 pt-3">
                    <p className="text-xs text-zinc-400 mb-2">{abn.description}</p>
                    {abn.rootCause && <p className="text-xs text-zinc-500"><strong className="text-zinc-400">{tr('abnormality.root_cause')}:</strong> {abn.rootCause}</p>}
                    {abn.containmentAction && <p className="text-xs text-zinc-500 mt-1"><strong className="text-zinc-400">Containment:</strong> {abn.containmentAction}</p>}
                    {abn.correctiveAction && <p className="text-xs text-zinc-500 mt-1"><strong className="text-zinc-400">Corrective:</strong> {abn.correctiveAction}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {actions.map(action => {
            const statusColors: Record<string, string> = { 'on-track': 'bg-emerald-500', 'at-risk': 'bg-amber-500', 'delayed': 'bg-red-500', 'completed': 'bg-blue-500', 'not-started': 'bg-zinc-500' };
            return (
              <div key={action.id} data-testid={`card-action-${action.id}`} className="glass rounded-xl p-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-1.5 h-12 rounded-full ${statusColors[action.status]}`} />
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded text-[10px] font-bold"
                    style={{ backgroundColor: `${SQDCM_LABELS[action.category].color}20`, color: SQDCM_LABELS[action.category].color }}>
                    {action.category}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-zinc-200">{action.title}</p>
                    <p className="text-[10px] text-zinc-500">{action.dept} • {action.owner} • Due: {action.dueDate}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] border ${PRIORITY_COLORS[action.priority]}`}>
                    {tr(`priority.${action.priority}`)}
                  </span>
                  <div className="flex items-center gap-2 w-32">
                    <input type="range" min="0" max="100" value={action.progress}
                      onChange={e => updateActProgress(action.id, parseInt(e.target.value))}
                      className="flex-1 h-1 appearance-none bg-white/10 rounded-full accent-blue-500" />
                    <span className="text-[10px] text-zinc-400 font-mono w-8">{action.progress}%</span>
                  </div>
                  <select value={action.status} onChange={e => updateActStatus(action.id, e.target.value as Status)}
                    className="px-2 py-1 rounded text-[10px] bg-white/5 border border-white/10 text-zinc-300 outline-none">
                    <option value="not-started">Not Started</option>
                    <option value="on-track">On Track</option>
                    <option value="at-risk">At Risk</option>
                    <option value="delayed">Delayed</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAbnForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowAbnForm(false)}>
          <div className="glass-strong rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{tr('abnormality.add')}</h3>
              <button onClick={() => setShowAbnForm(false)} className="text-zinc-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input data-testid="input-abn-title" placeholder="Titre" value={abnForm.title || ''} onChange={e => setAbnForm({ ...abnForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
              <textarea data-testid="input-abn-description" placeholder="Description" value={abnForm.description || ''} onChange={e => setAbnForm({ ...abnForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none h-20 resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <select data-testid="select-abn-category" value={abnForm.category || ''} onChange={e => setAbnForm({ ...abnForm, category: e.target.value as SQDCMCategory })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                  <option value="">Catégorie</option>
                  {SQDCM_CATEGORIES.map(c => <option key={c} value={c}>{c} - {SQDCM_LABELS[c].fr}</option>)}
                </select>
                <select data-testid="select-abn-dept" value={abnForm.dept || ''} onChange={e => setAbnForm({ ...abnForm, dept: e.target.value as Dept })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                  <option value="">Département</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input data-testid="input-abn-detected-by" placeholder="Détecté par" value={abnForm.detectedBy || ''} onChange={e => setAbnForm({ ...abnForm, detectedBy: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
                <select data-testid="select-abn-severity" value={abnForm.severity || 'medium'} onChange={e => setAbnForm({ ...abnForm, severity: e.target.value as Priority })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                  <option value="critical">Critique</option>
                  <option value="high">Haute</option>
                  <option value="medium">Moyenne</option>
                  <option value="low">Basse</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowAbnForm(false)} className="px-4 py-2 text-sm text-zinc-400">{tr('common.cancel')}</button>
              <button data-testid="button-save-abnormality" onClick={saveAbn} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm">
                <Save size={14} />
                {tr('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showActForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowActForm(false)}>
          <div className="glass-strong rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{tr('action.add')}</h3>
              <button onClick={() => setShowActForm(false)} className="text-zinc-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input data-testid="input-act-title" placeholder="Titre" value={actForm.title || ''} onChange={e => setActForm({ ...actForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
              <textarea data-testid="input-act-description" placeholder="Description" value={actForm.description || ''} onChange={e => setActForm({ ...actForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none h-20 resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <select data-testid="select-act-category" value={actForm.category || ''} onChange={e => setActForm({ ...actForm, category: e.target.value as SQDCMCategory })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                  <option value="">Catégorie</option>
                  {SQDCM_CATEGORIES.map(c => <option key={c} value={c}>{c} - {SQDCM_LABELS[c].fr}</option>)}
                </select>
                <select data-testid="select-act-dept" value={actForm.dept || ''} onChange={e => setActForm({ ...actForm, dept: e.target.value as Dept })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                  <option value="">Département</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input data-testid="input-act-owner" placeholder="Responsable" value={actForm.owner || ''} onChange={e => setActForm({ ...actForm, owner: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
                <input data-testid="input-act-due-date" type="date" value={actForm.dueDate || ''} onChange={e => setActForm({ ...actForm, dueDate: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none" />
              </div>
              <select data-testid="select-act-priority" value={actForm.priority || 'medium'} onChange={e => setActForm({ ...actForm, priority: e.target.value as Priority })}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-zinc-200 outline-none">
                <option value="critical">Critique</option>
                <option value="high">Haute</option>
                <option value="medium">Moyenne</option>
                <option value="low">Basse</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowActForm(false)} className="px-4 py-2 text-sm text-zinc-400">{tr('common.cancel')}</button>
              <button data-testid="button-save-action" onClick={saveAct} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
                <Save size={14} />
                {tr('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
