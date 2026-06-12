import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, Trash2, FileText, Download, Activity, Target, User } from 'lucide-react';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';
import { getSavedPlans, deleteSavedPlan } from '../services/api';

const Dashboard = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await getSavedPlans();
        if (res.success) {
          setPlans(res.data);
        } else {
          setError(res.message || 'Failed to load plans');
        }
      } catch (e) {
        setError('Could not connect to the server');
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });

  const deletePlan = async (id) => {
    if (!window.confirm('Terminate this data record? This action cannot be undone.')) return;
    try {
      await deleteSavedPlan(id);
      setPlans(plans.filter(p => p.id !== id));
    } catch {
      alert('Failed to delete plan');
    }
  };

  const getMealPreview = (plan) => {
    const data = plan.responseData;
    if (!data) return 'No preview available';
    if (plan.type === 'adult') return data.goal || data.daily_calories ? `Goal: ${data.goal || ''}  |  ${data.daily_calories || plan.calories || ''} kcal/day` : 'Adult meal plan generated';
    if (plan.type === 'child') return typeof data.diet_plan === 'string' ? data.diet_plan.slice(0, 120) + '...' : 'Pediatric diet plan generated';
    return 'Meal plan generated';
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row justify-between items-end mb-12 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-500 font-mono text-xs tracking-[0.3em] uppercase">
              <LayoutDashboard size={14} /> Central Command
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-white italic">
              DIET <span className="text-blue-600">ARCHIVE</span>
            </h1>
            <p className="text-slate-500 max-w-md font-medium">
              Accessing encrypted meal protocols and nutritional telemetry.
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              className="bg-blue-600 hover:bg-blue-500 text-white border-none px-6 rounded-xl flex items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.3)]"
              onClick={() => window.location.href = '/adult'}
            >
              <Plus size={18} /> Adult Protocol
            </Button>
            <Button
              className="bg-slate-800 hover:bg-slate-700 text-white border-border/10 px-6 rounded-xl flex items-center gap-2"
              onClick={() => window.location.href = '/child'}
            >
              <Plus size={18} /> Child Protocol
            </Button>
          </div>
        </div>

        {/* Stats HUD */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard icon={<FileText className="text-blue-500" />} label="Total Records" value={plans.length} />
          <StatCard icon={<Activity className="text-emerald-500" />} label="Adult Optimization" value={plans.filter(p => p.type === 'adult').length} />
          <StatCard icon={<User className="text-purple-500" />} label="Pediatric Modules" value={plans.filter(p => p.type === 'child').length} />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Decrypting Database...</p>
          </div>
        ) : error ? (
          <div className="text-center py-32 bg-red-900/10 rounded-3xl border border-dashed border-red-800">
            <div className="text-6xl mb-4 opacity-20">⚠️</div>
            <h3 className="text-xl font-bold text-red-400">Connection Error</h3>
            <p className="text-slate-600 mt-2">{error}</p>
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-32 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
            <div className="text-6xl mb-4 opacity-20">📂</div>
            <h3 className="text-xl font-bold text-slate-400">Archive Empty</h3>
            <p className="text-slate-600 mt-2">Generate your first meal plan to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {plans.map(plan => (
              <div
                key={plan.id}
                className="group relative bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden hover:border-blue-500/50 transition-all duration-500"
              >
                <div className={`h-1 w-full ${plan.type === 'adult' ? 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]' : 'bg-purple-600 shadow-[0_0_10px_rgba(147,51,234,0.5)]'}`} />

                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${plan.type === 'adult' ? 'text-blue-400 border-blue-400/30' : 'text-purple-400 border-purple-400/30'}`}>
                          {plan.type}
                        </span>
                        <span className="text-slate-600 font-mono text-[10px]">{formatDate(plan.createdAt)}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">
                        {plan.type === 'adult' ? 'Metabolic Optimization' : 'Growth & Nutrition Module'}
                      </h3>
                    </div>
                    <button
                      onClick={() => deletePlan(plan.id)}
                      className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {plan.type === 'adult' && (
                    <div className="grid grid-cols-4 gap-4 mb-8">
                      <MacroBox label="KCAL" value={plan.calories ? Math.round(plan.calories) : '—'} color="text-blue-400" />
                      <MacroBox label="PRO" value={plan.protein ? `${Math.round(plan.protein)}g` : '—'} color="text-emerald-400" />
                      <MacroBox label="CARB" value={plan.carbs ? `${Math.round(plan.carbs)}g` : '—'} color="text-amber-400" />
                      <MacroBox label="FAT" value={plan.fats ? `${Math.round(plan.fats)}g` : '—'} color="text-rose-400" />
                    </div>
                  )}

                  <div className="bg-black/40 border border-slate-800 rounded-2xl p-5 mb-8">
                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-3">
                      <Target size={12} /> Plan Preview
                    </div>
                    <div className="text-sm text-slate-400 font-medium leading-relaxed italic opacity-80 line-clamp-3">
                      {getMealPreview(plan)}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-6 border-t border-slate-800/50">
                    <button className="text-sm font-bold text-blue-500 hover:text-blue-400 flex items-center gap-2">
                      Full Analysis →
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                    >
                      <Download size={14} /> Export PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex items-center gap-5">
    <div className="p-3 bg-slate-800/50 rounded-xl">{icon}</div>
    <div>
      <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</div>
      <div className="text-2xl font-black text-white">{value}</div>
    </div>
  </div>
);

const MacroBox = ({ label, value, color }) => (
  <div className="bg-slate-800/20 border border-slate-800/50 p-2 rounded-xl text-center">
    <div className={`text-sm font-black ${color}`}>{value}</div>
    <div className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">{label}</div>
  </div>
);

export default Dashboard;
