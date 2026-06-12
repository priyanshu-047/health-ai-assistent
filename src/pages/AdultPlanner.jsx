import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';

// Component Imports
import Header from '../components/Header';
import Button from '../components/Button';
import Card from '../components/Card';
import StepIndicator from '../components/StepIndicator';
import { generateAdultPlan } from '../services/api';

extend({ UnrealBloomPass });

// --- 3D Background Component ---
const ParticleSwarm = () => {
  const meshRef = useRef();
  const count = 10000;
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
      const r = 40;
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi + time * 0.1;
      target.set(r * Math.cos(theta) * Math.sin(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(phi));
      pColor.setHex(0x00ff88); 
      positions[i].lerp(target, 0.05);
      dummy.position.copy(positions[i]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, pColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[null, null, count]}>
    <tetrahedronGeometry args={[0.2]} />
    <meshBasicMaterial color="#ffffff" />
  </instancedMesh>;
};

const AdultPlanner = () => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    age: '', gender: 'male', weight: '', height: '', activity: 'medium',
    goal: 'Maintenance', allergy: 'None', regional: 'Indian', disease: 'None',
    diabetes_type: 'None', thyroid_type: 'None', bp_level: 'Normal',
    cholesterol_level: 'Normal', liver_stage: 'None', kidney_stage: 'None',
    gastric_issue: 'None', state: 'Delhi', disease_duration: 'None',
    tablet_times: 'None', diet: 'Vegetarian', workout_type: 'No Workout',
    workout_duration: 0, oil_preference: 'Mustard', stress: 'Low',
    smoking: 'No', alcohol: 'No', breakfast: 'Normal', lunch: 'Normal',
    dinner: 'Normal', chapati_count: 2, eat_rice: 'yes', rice_type: 'White',
    rice_quantity: 'Medium', rice_per_day: 1, paneer_intake: 0, soy_intake: 0,
    egg_days: 0, eggs_per_day: 0, chicken_days: 0, chicken_grams: '0g',
    fish_days: 0, fish_grams: '0g', milk_glass: 0, milk_type: 'None',
    eat_out: 0, eat_out_food: 'None', water_require: 0
  });

  const steps = [
    { id: 0, label: 'Basic Info' },
    { id: 1, label: 'Lifestyle' },
    { id: 2, label: 'Medical' },
    { id: 3, label: 'Dietary Detail' },
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: checked ? [...prev[name], value] : prev[name].filter(item => item !== value) 
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const nextStep = () => { if (step < steps.length - 1) setStep(step + 1); };
  const prevStep = () => { if (step > 0) setStep(step - 1); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const aiResponse = await generateAdultPlan(formData);
      setResult(aiResponse);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate plan.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
  const inputClass = "w-full p-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-white placeholder:text-gray-500 transition-all outline-none";
  const labelClass = "block text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2";
  const sectionTitle = "col-span-full text-xl font-black text-teal-400 font-mono tracking-tighter border-l-4 border-teal-500 pl-4 mb-2 uppercase";

  switch (step) {
    case 0: // CORE BIOMETRICS
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>01 // Primary Biometrics</h3>
          <div><label className={labelClass}>Age</label><input type="number" name="age" value={formData.age} onChange={handleInputChange} className={inputClass} placeholder="Years" /></div>
          <div>
            <label className={labelClass}>Gender</label>
            <select name="gender" value={formData.gender} onChange={handleInputChange} className={inputClass}>
              <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
            </select>
          </div>
          <div><label className={labelClass}>Weight (kg)</label><input type="number" name="weight" value={formData.weight} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Height (cm)</label><input type="number" name="height" value={formData.height} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>State / Location</label><input type="text" name="state" value={formData.state} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Regional Cuisine</label><input type="text" name="regional" value={formData.regional} onChange={handleInputChange} className={inputClass} placeholder="e.g. South Indian, Mediterranean" /></div>
        </div>
      );

    case 1: // CLINICAL PATHOLOGY (Custom Inputs for Disease/Allergy)
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>02 // Clinical Profile</h3>
          <div className="col-span-full">
            <label className={labelClass}>Existing Diseases / Conditions</label>
            <input type="text" name="disease" value={formData.disease} onChange={handleInputChange} className={inputClass} placeholder="Enter specific disease name (e.g. PCOD, Asthma)" />
          </div>
          <div><label className={labelClass}>Disease Duration</label><input type="text" name="disease_duration" value={formData.disease_duration} onChange={handleInputChange} className={inputClass} placeholder="e.g. 2 years" /></div>
          <div><label className={labelClass}>Medication Times/Day</label><input type="text" name="tablet_times" value={formData.tablet_times} onChange={handleInputChange} className={inputClass} placeholder="e.g. Before Breakfast" /></div>
          <div className="col-span-full">
            <label className={labelClass}>Allergies</label>
            <input type="text" name="allergy" value={formData.allergy} onChange={handleInputChange} className={inputClass} placeholder="Enter any food or chemical allergies" />
          </div>
          <div className="grid grid-cols-2 gap-4 col-span-full">
            <div><label className={labelClass}>Diabetes Status</label><input type="text" name="diabetes_type" value={formData.diabetes_type} onChange={handleInputChange} className={inputClass} placeholder="None / Type 2" /></div>
            <div><label className={labelClass}>Thyroid Type</label><input type="text" name="thyroid_type" value={formData.thyroid_type} onChange={handleInputChange} className={inputClass} placeholder="Hypo / Hyper" /></div>
          </div>
        </div>
      );

    case 2: // ORGAN HEALTH & VITALS
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>03 // Vitals & Organ Status</h3>
          <div><label className={labelClass}>BP Level</label><input type="text" name="bp_level" value={formData.bp_level} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Cholesterol</label><input type="text" name="cholesterol_level" value={formData.cholesterol_level} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Gastric Issue</label><input type="text" name="gastric_issue" value={formData.gastric_issue} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Liver Stage</label><input type="text" name="liver_stage" value={formData.liver_stage} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Kidney Stage</label><input type="text" name="kidney_stage" value={formData.kidney_stage} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Stress Level</label><select name="stress" value={formData.stress} onChange={handleInputChange} className={inputClass}><option>Low</option><option>Medium</option><option>High</option></select></div>
        </div>
      );

    case 3: // LIFESTYLE & WORKOUT
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>04 // Performance & Activity</h3>
          <div><label className={labelClass}>Primary Goal</label><select name="goal" value={formData.goal} onChange={handleInputChange} className={inputClass}><option>Maintenance</option><option>Weight Loss</option><option>Muscle Gain</option></select></div>
          <div><label className={labelClass}>Activity Level</label><select name="activity" value={formData.activity} onChange={handleInputChange} className={inputClass}><option>sedentary</option><option>medium</option><option>active</option></select></div>
          <div><label className={labelClass}>Workout Type</label><input type="text" name="workout_type" value={formData.workout_type} onChange={handleInputChange} className={inputClass} placeholder="e.g. Weightlifting" /></div>
          <div><label className={labelClass}>Duration (Mins)</label><input type="number" name="workout_duration" value={formData.workout_duration} onChange={handleInputChange} className={inputClass} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelClass}>Smoking</label><select name="smoking" value={formData.smoking} onChange={handleInputChange} className={inputClass}><option>No</option><option>Yes</option></select></div>
            <div><label className={labelClass}>Alcohol</label><select name="alcohol" value={formData.alcohol} onChange={handleInputChange} className={inputClass}><option>No</option><option>Yes</option></select></div>
          </div>
          <div><label className={labelClass}>Water (Glasses/Day)</label><input type="number" name="water_require" value={formData.water_require} onChange={handleInputChange} className={inputClass} /></div>
        </div>
      );

    case 4: // BASIC DIET
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>05 // Dietary Baseline</h3>
          <div><label className={labelClass}>Diet Type</label><select name="diet" value={formData.diet} onChange={handleInputChange} className={inputClass}><option>Vegetarian</option><option>Non-Vegetarian</option><option>Vegan</option></select></div>
          <div><label className={labelClass}>Oil Preference</label><input type="text" name="oil_preference" value={formData.oil_preference} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Chapati Count/Meal</label><input type="number" name="chapati_count" value={formData.chapati_count} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Eat Rice?</label><select name="eat_rice" value={formData.eat_rice} onChange={handleInputChange} className={inputClass}><option value="yes">Yes</option><option value="no">No</option></select></div>
          <div><label className={labelClass}>Rice Type</label><input type="text" name="rice_type" value={formData.rice_type} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Rice Quantity</label><input type="text" name="rice_quantity" value={formData.rice_quantity} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Breakfast Size</label><input type="text" name="breakfast" value={formData.breakfast} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Lunch Size</label><input type="text" name="lunch" value={formData.lunch} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Dinner Size</label><input type="text" name="dinner" value={formData.dinner} onChange={handleInputChange} className={inputClass} /></div>
        </div>
      );

    case 5: // PROTEIN & MACROS
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <h3 className={sectionTitle}>06 // Protein & Dining Habits</h3>
          <div><label className={labelClass}>Paneer Intake (g)</label><input type="number" name="paneer_intake" value={formData.paneer_intake} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Soy Intake (g)</label><input type="number" name="soy_intake" value={formData.soy_intake} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Milk (Glasses)</label><input type="number" name="milk_glass" value={formData.milk_glass} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Eggs/Day</label><input type="number" name="eggs_per_day" value={formData.eggs_per_day} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Chicken Days/Wk</label><input type="number" name="chicken_days" value={formData.chicken_days} onChange={handleInputChange} className={inputClass} /></div>
          <div><label className={labelClass}>Fish Days/Wk</label><input type="number" name="fish_days" value={formData.fish_days} onChange={handleInputChange} className={inputClass} /></div>
          <div className="col-span-full border-t border-white/10 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Eat Out (Times/Wk)</label><input type="number" name="eat_out" value={formData.eat_out} onChange={handleInputChange} className={inputClass} /></div>
              <div><label className={labelClass}>Favorite Cheat Food</label><input type="text" name="eat_out_food" value={formData.eat_out_food} onChange={handleInputChange} className={inputClass} /></div>
            </div>
          </div>
        </div>
      );
      
    default: return null;
  }
};

const renderResult = () => {
  if (!result) return null;

  // Safely parse the meal_plan string if it's not already an object
  const mealPlanData = typeof result.meal_plan === 'string' 
    ? JSON.parse(result.meal_plan) 
    : result.meal_plan;

  return (
    <div className="mt-10 space-y-10 animate-fade-in pb-32">
      {/* 1. TOP STATS: DIAGNOSTIC METRICS */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-2xl">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4 uppercase tracking-tighter">
              Diagnostic Metrics
            </h2>
            <p className="text-gray-500 text-xs mt-1 uppercase tracking-widest ml-5">Biological Baseline Analysis</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block">Goal Status</span>
            <span className="text-xl font-black text-white">{result.goal}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'BMI', val: result.bmi, color: 'text-teal-400' },
            { label: 'Daily Cal', val: result.daily_calories, color: 'text-emerald-400' },
            { label: 'Protein', val: `${result.protein_g}g`, color: 'text-blue-400' },
            { label: 'Carbs', val: `${result.carbs_g}g`, color: 'text-amber-400' },
            { label: 'Fats', val: `${result.fats_g}g`, color: 'text-purple-400' },
            { label: 'Water', val: `${result.water_requirement}L`, color: 'text-cyan-400' },
            { label: 'BMR', val: result.bmr, color: 'text-rose-400' }
          ].map((stat, i) => (
            <div key={i} className="p-4 rounded-2xl border border-white/5 bg-black/20 text-center">
              <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter mb-1">{stat.label}</p>
              <p className={`text-xl font-black ${stat.color}`}>{stat.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. MEAL PROTOCOL LIST */}
      <div className="space-y-12">
        {Object.entries(mealPlanData.meal_plan).map(([day, meals], dayIndex) => (
          <div key={day} className="relative">
            <div className="flex items-center mb-8">
              <div className="bg-teal-500 text-black px-4 py-1 rounded-sm font-black text-sm uppercase tracking-widest mr-4">
                {day}
              </div>
              <div className="h-[1px] flex-grow bg-gradient-to-r from-teal-500/50 to-transparent"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meals.map((m, idx) => (
                <div key={idx} className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-teal-500/50 transition-all duration-500 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 blur-2xl group-hover:bg-teal-500/20 transition-all"></div>
                  
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <span className="text-[10px] font-black text-teal-400 bg-teal-500/10 px-2 py-1 rounded border border-teal-500/20 uppercase">
                      {m.meal}
                    </span>
                    <span className="text-gray-500 text-[10px] font-mono">{m.time}</span>
                  </div>

                  <h4 className="text-lg font-bold text-white mb-2 group-hover:text-teal-400 transition-colors">{m.food}</h4>
                  <p className="text-sm text-gray-400 leading-relaxed mb-6 h-12 overflow-hidden italic">"{m.benefit}"</p>
                  
                  <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-300">Macro Impact</span>
                    <span className="text-xs font-black text-teal-500">+{m.protein}g P</span>
                  </div>
                </div>
              ))}

              {/* Day Summary Card */}
              {mealPlanData.day_summaries && mealPlanData.day_summaries[day] && (
                <div className="lg:col-span-3 bg-teal-500/5 border border-teal-500/20 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400">⚡</div>
                     <div>
                       <p className="text-[10px] font-bold text-teal-500 uppercase">Daily Optimization Summary</p>
                       <p className="text-sm text-gray-300">{mealPlanData.day_summaries[day].health_benefits}</p>
                     </div>
                   </div>
                   <div className="text-right shrink-0">
                     <p className="text-xs font-bold text-white">Day Total: {mealPlanData.day_summaries[day].total_protein}g Protein</p>
                   </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 3. FINAL ACTION CTA */}
      <div className="flex flex-col items-center justify-center space-y-6 py-12 border-t border-white/10 no-print">
        <div className="text-center">
          <p className="text-teal-500 font-mono text-xs uppercase tracking-[0.4em] mb-2">Protocol Generation Complete</p>
          <h3 className="text-2xl font-bold text-white">Ready for Implementation?</h3>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4">
          <button 
            onClick={() => window.print()}
            className="group relative px-8 py-4 bg-white text-black font-black text-sm uppercase tracking-widest rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-2">
              📥 Download PDF Protocol
            </span>
            <div className="absolute inset-0 bg-teal-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>

          <button 
            onClick={() => setResult(null)}
            className="px-8 py-4 bg-transparent border border-white/20 text-white font-black text-sm uppercase tracking-widest rounded-full hover:bg-white/5 transition-all"
          >
            Start New Analysis
          </button>
        </div>
      </div>
    </div>
  );
};

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden">
      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 100], fov: 60 }}>
          <ParticleSwarm />
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.3} />
          <Effects disableGamma>
            <unrealBloomPass threshold={0} strength={1.2} radius={0.4} />
          </Effects>
        </Canvas>
      </div>

      <div className="relative z-10">
        <Header />
        <div className="max-w-6xl mx-auto px-4 mt-8">
          {!result ? (
            <div className="space-y-8 animate-fade-in">
              <div className="text-center">
                <h1 className="text-5xl font-black bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">ADULT PLANNER</h1>
                <p className="text-gray-500 mt-2 uppercase tracking-[0.3em] text-sm">AI Diagnostic Module v2.0</p>
              </div>
              <Card className="p-8 border-white/10 bg-black/40 backdrop-blur-2xl rounded-3xl shadow-none">
                <StepIndicator steps={steps} currentStep={step} />
                <div className="mt-10 p-10 bg-white/5 rounded-2xl border border-white/5">
                  {renderStep()}
                  <div className="mt-12 flex justify-between pt-8 border-t border-white/10">
                    <Button variant="secondary" onClick={prevStep} disabled={step === 0}>Back</Button>
                    {step < steps.length - 1 ? (
                      <Button variant="primary" onClick={nextStep}>Next Phase</Button>
                    ) : (
                      <Button variant="primary" onClick={handleSubmit} disabled={loading}>{loading ? 'Initializing...' : 'Generate Protocol'}</Button>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            renderResult()
          )}
        </div>
      </div>
    </div>
  );
};

export default AdultPlanner;