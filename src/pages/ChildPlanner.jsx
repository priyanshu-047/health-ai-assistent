import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';

// Component Imports
import Header from '../components/Header';
import Button from '../components/Button';
import Card from '../components/Card';
import { generateChildPlan } from '../services/api';

extend({ UnrealBloomPass });

// --- Particle Background stays the same ---
const ParticleSwarm = () => {
  const meshRef = useRef();
  const count = 8000;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const pColor = useMemo(() => new THREE.Color(), []);
  const positions = useMemo(() => {
    const pos = [];
    for(let i=0; i<count; i++) pos.push(new THREE.Vector3((Math.random()-0.5)*120, (Math.random()-0.5)*120, (Math.random()-0.5)*120));
    return pos;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const r = 45;
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi + time * 0.15;
      target.set(r * Math.cos(theta) * Math.sin(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(phi));
      pColor.setHex(0x6366f1); 
      positions[i].lerp(target, 0.03);
      dummy.position.copy(positions[i]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, pColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <octahedronGeometry args={[0.25]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
};

const ChildPlanner = () => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  const [formData, setFormData] = useState({
    age: '', weight_kg: 0, height_cm: 0, gender: 'male',
    diet_type: 'Vegetarian', food_region: 'North Indian',
    behaviour: ['Good Eating Habits'], goals: ['Healthy growth'],
    allergies: "", preferences: "", sleep_hours: 9,
    activity_level: 'Moderate', milk_qty: 250, food_intake: '2 servings',
    mealsPerDay: 3, breakfast: '', school_tiffin: '', lunch: '', dinner: ''
  });

  const steps = [
    { id: 0, label: 'Biometrics' },
    { id: 1, label: 'Behavior' },
    { id: 2, label: 'Diet' },
    { id: 3, label: 'Lifestyle' },
    { id: 4, label: 'Recall' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleArray = (name, value) => {
    setFormData(prev => {
      const current = prev[name];
      const exists = current.includes(value);
      return {
        ...prev,
        [name]: exists ? current.filter(i => i !== value) : [...current, value]
      };
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const sanitizedData = {
        ...formData,
        allergies: formData.allergies.split(',').map(s => s.trim()).filter(Boolean),
        preferences: formData.preferences.split(',').map(s => s.trim()).filter(Boolean),
        mealsPerDay: Number(formData.mealsPerDay),
        weight_kg: Number(formData.weight_kg),
        height_cm: Number(formData.height_cm),
        age: Number(formData.age)
      };

      const aiResponse = await generateChildPlan(sanitizedData);
      setResult(aiResponse);
    } catch (error) {
      console.error(error);
      alert('Validation Error: Ensure all numbers are filled correctly.');
    } finally {
      setLoading(false);
    }
  };

  // --- NEW: THE RENDER RESULT LOGIC ---
const renderResultContent = () => {
    if (!result || !result.success) return null;

    let data = {};
    try {
      // 1. Clean the string
      const rawString = result.diet_plan.trim();

      // 2. Handle the 'Two-JSON-Objects' issue:
      // We look for all matches of { ... } and merge them
      const jsonMatches = rawString.match(/\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g);
      
      if (jsonMatches) {
        jsonMatches.forEach(match => {
          const parsed = JSON.parse(match);
          data = { ...data, ...parsed }; // Merge status, meal_plan, and final_words
        });
      } else {
        throw new Error("No valid JSON found");
      }
    } catch (e) {
      console.error("Parse Error:", e);
      return (
        <div className="p-8 bg-red-500/10 border border-red-500/20 rounded-3xl text-center">
          <h2 className="text-red-400 font-black mb-4 uppercase tracking-tighter">Data Formatting Error</h2>
          <pre className="text-[10px] text-gray-500 bg-black p-4 rounded-xl overflow-auto text-left">
            {result.diet_plan}
          </pre>
          <Button variant="secondary" className="mt-6" onClick={() => setResult(null)}>Reset & Retry</Button>
        </div>
      );
    }

    return (
      <div className="space-y-10 animate-fade-in pb-20">
        {/* GROWTH PROTOCOL HEADER */}
        <div className="bg-indigo-500/5 backdrop-blur-3xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden print:bg-gray-50 print:border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
            <div>
              <h2 className="text-3xl font-black text-white print:text-black tracking-tighter uppercase">
                Growth Diet <span className="text-indigo-400">v4.2</span>
              </h2>
              <p className="text-gray-400 print:text-gray-600 text-xs mt-1 font-mono tracking-widest italic uppercase">
                {data.description?.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
               {data.description?.key_benefits?.map((benefit, i) => (
                 <span key={i} className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-black text-indigo-300 print:text-indigo-600 uppercase">
                   {benefit}
                 </span>
               ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 border-t border-white/5 pt-8 print:border-gray-200">
             <div className="p-4 bg-black/20 rounded-2xl border border-white/5 print:bg-white">
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-2">Protocol Standards</p>
                <p className="text-xs text-gray-300 print:text-black leading-tight">{data.final_words?.line1}</p>
             </div>
             <div className="p-4 bg-black/20 rounded-2xl border border-white/5 print:bg-white">
                <p className="text-[10px] font-bold text-gray-500 uppercase mb-2">Core Foods</p>
                <p className="text-xs text-gray-300 print:text-black leading-tight">
                    {Array.isArray(data.description?.foods_to_include) 
                      ? data.description.foods_to_include.join(', ') 
                      : data.description?.foods_to_include}
                </p>
             </div>
             <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 print:bg-white">
                <p className="text-[10px] font-bold text-indigo-400 uppercase mb-2">Daily Goal</p>
                <p className="text-xs text-gray-300 print:text-black leading-tight">{data.final_words?.line2}</p>
             </div>
          </div>
        </div>

        {/* MEAL PLAN DAYS */}
        <div className="space-y-12">
          {data.meal_plan && Object.entries(data.meal_plan).map(([day, meals]) => (
            <div key={day} className="relative">
              <div className="flex items-center mb-6">
                <div className="bg-indigo-600 text-white px-6 py-1 rounded-full font-black text-[10px] uppercase tracking-[0.2em] mr-4 shadow-lg print:border print:border-black">
                  {day}
                </div>
                <div className="h-[1px] flex-grow bg-gradient-to-r from-indigo-500/30 to-transparent print:bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {meals.map((m, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-indigo-500/30 transition-all print:bg-white print:border-gray-300">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[9px] font-black text-indigo-400 uppercase">{m.meal}</span>
                      <span className="text-gray-500 text-[10px] font-mono">{m.time}</span>
                    </div>
                    <h4 className="text-[13px] font-bold text-white print:text-black mb-3 min-h-[40px] leading-snug">{m.food}</h4>
                    <p className="text-[9px] text-gray-400 print:text-gray-600 italic font-mono border-t border-white/5 pt-3 print:border-gray-100">
                      {m.benefit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ACTION PANEL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
          <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-8">
             <h3 className="text-sm font-black text-white mb-4 uppercase tracking-widest">Parental Instructions</h3>
             <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                {data.description?.parent_tips?.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3 text-[11px] text-gray-400 leading-relaxed">
                    <span className="text-indigo-500">→</span> {tip}
                  </li>
                ))}
             </ul>
          </div>

          <div className="flex flex-col gap-3">
             <button 
               onClick={() => window.print()}
               className="w-full py-6 bg-indigo-500 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-xl transition-all active:scale-95"
             >
               Download as PDF 
             </button>
             <button 
               onClick={() => setResult(null)}
               className="w-full py-4 bg-white/5 text-gray-500 border border-white/10 rounded-3xl font-bold text-[10px] uppercase tracking-widest hover:bg-white/10"
             >
               Start New Analysis
             </button>
          </div>
        </div>

        <div className="text-center text-[9px] text-gray-600 uppercase font-black tracking-[0.4em] py-10 border-t border-white/5 print:text-gray-400 print:border-gray-100">
          DISCLAIMER: {data.final_words?.line3}
        </div>
      </div>
    );
  };

  const renderStep = () => {
    const inputClass = "w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 text-white placeholder:text-gray-500 outline-none";
    const labelClass = "block text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2";
    const sectionTitle = "col-span-full text-xl font-black text-indigo-400 font-mono tracking-tighter border-l-4 border-indigo-500 pl-4 mb-2 uppercase italic";

    switch (step) {
      case 0:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <h3 className={sectionTitle}>01 // Growth Parameters</h3>
            <div>
              <label className={labelClass}>Age (Years)</label>
              <input type="number" name="age" value={formData.age} onChange={handleInputChange} placeholder="e.g. 8" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleInputChange} className={inputClass}>
                <option value="male" className="bg-gray-900 text-white">Male</option>
                <option value="female" className="bg-gray-900 text-white">Female</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" name="weight_kg" value={formData.weight_kg} onChange={handleInputChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" name="height_cm" value={formData.height_cm} onChange={handleInputChange} className={inputClass} />
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-8 animate-fade-in">
            <h3 className={sectionTitle}>02 // Developmental Mapping</h3>
            <div>
              <p className={labelClass}>Eating Behavior Profile</p>
              <div className="flex flex-wrap gap-2">
                {["Picky Eater", "Skips Breakfast", "Overeats Snacks", "Good Eating Habits"].map(item => (
                  <button key={item} type="button" onClick={() => toggleArray("behaviour", item)} className={`px-4 py-2 rounded-xl text-[10px] font-black border transition-all ${formData.behaviour.includes(item) ? "bg-indigo-600 border-indigo-400 text-white" : "bg-white/5 border-white/10 text-gray-500"}`}>{item}</button>
                ))}
              </div>
            </div>
            <div>
              <p className={labelClass}>Primary Growth Objectives</p>
              <div className="flex flex-wrap gap-2">
                {["Healthy growth", "Improve immunity", "Increase weight", "Reduce junk habits"].map(item => (
                  <button key={item} type="button" onClick={() => toggleArray("goals", item)} className={`px-4 py-2 rounded-xl text-[10px] font-black border transition-all ${formData.goals.includes(item) ? "bg-cyan-600 border-cyan-400 text-white" : "bg-white/5 border-white/10 text-gray-500"}`}>{item}</button>
                ))}
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <h3 className={sectionTitle}>03 // Dietary Baseline</h3>
            <div>
              <label className={labelClass}>Dietary Classification</label>
              <select name="diet_type" value={formData.diet_type} onChange={handleInputChange} className={inputClass}>
                <option value="Vegetarian" className="bg-gray-900">Vegetarian</option>
                <option value="Eggetarian" className="bg-gray-900">Eggetarian</option>
                <option value="Non-Vegetarian" className="bg-gray-900">Non-Vegetarian</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Regional Cuisine</label>
              <input type="text" name="food_region" value={formData.food_region} onChange={handleInputChange} className={inputClass} />
            </div>
            <div className="col-span-full">
              <label className={labelClass}>Allergies (Comma separated)</label>
              <input type="text" name="allergies" value={formData.allergies} onChange={handleInputChange} placeholder="e.g. Peanuts, Milk" className={inputClass} />
            </div>
            <div className="col-span-full">
              <label className={labelClass}>Food Preferences</label>
              <input type="text" name="preferences" value={formData.preferences} onChange={handleInputChange} className={inputClass} />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <h3 className={sectionTitle}>04 // Vitality Indicators</h3>
            <div>
              <label className={labelClass}>Sleep (Hours)</label>
              <input type="number" name="sleep_hours" value={formData.sleep_hours} onChange={handleInputChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Activity</label>
              <select name="activity_level" value={formData.activity_level} onChange={handleInputChange} className={inputClass}>
                <option value="Sedentary" className="bg-gray-900">Sedentary</option>
                <option value="Moderate" className="bg-gray-900">Moderate</option>
                <option value="Very Active" className="bg-gray-900">Very Active</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Daily Milk (ml)</label>
              <input type="number" name="milk_qty" value={formData.milk_qty} onChange={handleInputChange} className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Meals Per Day</label>
                <select name="mealsPerDay" value={formData.mealsPerDay} onChange={handleInputChange} className={inputClass}>
                    {[3,4,5,6].map(n => <option key={n} value={n} className="bg-gray-900">{n} Meals</option>)}
                </select>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className={sectionTitle}>05 // 24-Hour Recall</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['breakfast', 'school_tiffin', 'lunch', 'dinner'].map((m) => (
                <div key={m}>
                  <label className={labelClass}>{m.replace('_', ' ')}</label>
                  <textarea name={m} value={formData[m]} onChange={handleInputChange} className={`${inputClass} h-24 resize-none`} />
                </div>
              ))}
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden">
      <div className="fixed inset-0 z-0 opacity-30 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 100], fov: 60 }}>
          <ParticleSwarm />
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>

      <div className="relative z-10">
        <Header />
        <main className="max-w-6xl mx-auto px-6 py-12">
          {!result ? (
            <div className="max-w-3xl mx-auto space-y-10">
              <div className="text-center">
                <h1 className="text-6xl font-black bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent tracking-tighter">CHILD PLANNER</h1>
                <p className="text-gray-500 mt-2 uppercase tracking-[0.4em] text-[9px] font-bold">Pediatric Growth Diagnostic v4.2</p>
              </div>

              <div className="flex justify-between items-center px-4">
                {steps.map((s, idx) => (
                  <div key={s.id} className="flex flex-col items-center flex-1">
                    <div className={`h-[2px] w-full mb-4 transition-all duration-700 ${idx <= step ? 'bg-indigo-500 shadow-[0_0_15px_#6366f1]' : 'bg-white/10'}`} />
                    <span className={`text-[9px] font-black uppercase tracking-widest ${idx <= step ? 'text-indigo-400' : 'text-gray-600'}`}>{s.label}</span>
                  </div>
                ))}
              </div>

              <Card className="p-8 border-white/10 bg-black/40 backdrop-blur-3xl rounded-[2rem]">
                {renderStep()}
                <div className="mt-12 flex justify-between pt-8 border-t border-white/5">
                  <Button variant="secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0}>Previous</Button>
                  {step < steps.length - 1 ? (
                    <Button variant="primary" onClick={() => setStep(s => s + 1)}>Continue Phase</Button>
                  ) : (
                    <Button variant="primary" onClick={handleSubmit} disabled={loading}>{loading ? 'Generating...' : 'Analyze & Generate'}</Button>
                  )}
                </div>
              </Card>
            </div>
          ) : (
            renderResultContent()
          )}
        </main>
      </div>

      {/* PRINT-ONLY CSS STYLES */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; }
          .bg-indigo-500\\/5, .bg-black\\/20, .bg-white\\/5 { 
            background-color: #f8fafc !important; 
            border: 1px solid #e2e8f0 !important; 
            color: black !important;
          }
          .text-white, .text-gray-300, .text-gray-400 { color: black !important; }
          .text-indigo-400, .text-indigo-300 { color: #4f46e5 !important; }
          .shadow-2xl, .shadow-xl { shadow: none !important; }
          canvas { display: none !important; }
          nav, header { display: none !important; }
        }
      `}} />
    </div>
  );
};

export default ChildPlanner;