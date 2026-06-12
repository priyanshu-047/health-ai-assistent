import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';

// Component Imports
import Header from '../components/Header';
import Button from '../components/Button';
import Card from '../components/Card';
import { 
  analyzeMedicalText, 
  analyzeMedicalImage, 
  analyzeMedicalBoth, 
  getMedicalAnalyzerInfo 
} from '../services/api';

extend({ UnrealBloomPass });

// --- 3D Background: DNA-like Helix Swarm ---
const DNABackground = () => {
  const meshRef = useRef();
  const count = 4000;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const t = i * 0.1;
      const x = Math.cos(t + time) * 20;
      const y = (i - count / 2) * 0.1;
      const z = Math.sin(t + time) * 20;
      
      dummy.position.set(x, y, z);
      dummy.rotation.set(time * 0.5, time * 0.2, 0);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshBasicMaterial color="#ef4444" transparent opacity={0.3} />
    </instancedMesh>
  );
};

const MedicalAnalyzer = () => {
  const [activeTab, setActiveTab] = useState('text');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [apiInfo, setApiInfo] = useState(null);
  
  const [textData, setTextData] = useState({ report_text: '', analysis_type: 'auto' });
  const [imageData, setImageData] = useState({ file: null, report_text: '', analysis_type: 'auto' });
  const [bothData, setBothData] = useState({ file: null, report_text: '', analysis_type: 'auto' });

  useEffect(() => {
    const fetchApiInfo = async () => {
      try {
        const info = await getMedicalAnalyzerInfo();
        setApiInfo(info);
      } catch (err) { console.error(err); }
    };
    fetchApiInfo();
  }, []);

  const executeAnalysis = async (apiCall) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await apiCall();
      setResult(response);
      if (!response.success) setError(response.error || 'Diagnostic mismatch');
    } catch (err) {
      setError(err.message || 'System error');
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyStyles = (urgency) => {
    switch (urgency?.toUpperCase()) {
      case 'CRITICAL': return 'border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]';
      case 'HIGH': return 'border-orange-500 text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]';
      case 'LOW': return 'border-emerald-500 text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]';
      default: return 'border-gray-500 text-gray-400';
    }
  };

  const renderResult = () => {
  if (!result) return null;
  const { recommendations, full_analysis, status, accuracy, urgency } = result;

  return (
    <div className="mt-12 space-y-8 animate-fade-in printable-area relative z-10 pb-20">
      {/* SECTION 1: TOP-LEVEL HUD METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">System Status</p>
          <p className={`text-2xl font-black ${status === 'NORMAL' ? 'text-emerald-400' : 'text-red-500'} animate-pulse`}>
            {status}
          </p>
        </div>

        <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">AI Confidence Score</p>
          <p className="text-2xl font-black text-blue-400">{accuracy}%</p>
          <div className="h-1 bg-white/5 mt-2 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 shadow-[0_0_12px_#3b82f6] transition-all duration-1000" style={{ width: `${accuracy}%` }} />
          </div>
        </div>

        <div className={`bg-black/60 backdrop-blur-xl border-2 p-6 rounded-2xl flex flex-col justify-center items-center ${getUrgencyStyles(urgency)}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Priority Level</p>
          <p className="text-2xl font-black">{urgency}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: CORE ANALYSIS & DIAGNOSTICS */}
        <div className="lg:col-span-2 space-y-8">
          {/* Analysis Card */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-3xl">
            <h3 className="text-xl font-bold text-white mb-6 border-l-4 border-red-500 pl-4 uppercase tracking-tighter italic">Diagnostic Synthesis</h3>
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 leading-relaxed font-mono text-sm bg-black/30 p-6 rounded-xl border border-white/5 whitespace-pre-wrap">
                {full_analysis}
              </p>
            </div>
          </div>

          {/* Tests & Medication Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
              <h4 className="text-blue-400 font-bold text-[10px] uppercase mb-4 tracking-[0.2em]">Required Diagnostic Tests</h4>
              <div className="space-y-2">
                {recommendations?.tests?.map((test, i) => (
                  <div key={i} className="flex items-center gap-3 bg-blue-500/10 p-2 rounded-lg border border-blue-500/20 text-xs text-blue-200">
                    <span className="w-1 h-1 bg-blue-400 rounded-full" /> {test}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
              <h4 className="text-amber-400 font-bold text-[10px] uppercase mb-4 tracking-[0.2em]">Pharmacological Intervention</h4>
              <p className="text-white font-mono text-sm mb-4">{recommendations?.medication}</p>
              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] text-gray-500 uppercase mb-1">Hospitalization Status</p>
                <p className={`text-lg font-bold ${recommendations?.hospitalization === 'Required' ? 'text-red-400' : 'text-emerald-400'}`}>
                  {recommendations?.hospitalization}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTION PROTOCOLS */}
        <div className="space-y-6">
          {/* Immediate Actions */}
          <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10 text-4xl font-black">!</div>
            <h4 className="text-red-400 font-bold text-xs uppercase mb-4 tracking-widest">Immediate Actions</h4>
            <ul className="space-y-3">
              {recommendations?.immediate?.map((rec, i) => (
                <li key={i} className="text-sm text-gray-200 flex gap-2"><span className="text-red-500">▶</span> {rec}</li>
              ))}
            </ul>
          </div>

          {/* Specialist Referral */}
          <div className="bg-blue-600/10 border border-blue-500/30 p-6 rounded-2xl">
            <h4 className="text-blue-400 font-bold text-[10px] uppercase mb-1 tracking-widest">Specialist Routing</h4>
            <p className="text-xl font-black text-white">{recommendations?.specialist}</p>
          </div>

          {/* Timeline Tracking (Short, Long, Home) */}
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-6">
             <div>
               <h5 className="text-[10px] font-bold text-emerald-400 uppercase mb-2">Home Care & Recovery</h5>
               <div className="flex flex-wrap gap-2">
                 {recommendations?.home_care?.map((item, i) => (
                   <span key={i} className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded border border-emerald-500/30">{item}</span>
                 ))}
               </div>
             </div>

             <div className="border-t border-white/10 pt-4">
               <h5 className="text-[10px] font-bold text-gray-400 uppercase mb-2">Follow-up Protocols</h5>
               <ul className="text-xs text-gray-500 space-y-2">
                 {recommendations?.short_term?.map((item, i) => <li key={i}>• {item}</li>)}
                 {recommendations?.long_term?.map((item, i) => <li key={i}>• {item}</li>)}
               </ul>
             </div>
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 no-print mt-10">
        <button 
          onClick={() => window.print()} 
          className="bg-white text-black px-10 py-4 rounded-full font-black text-xs tracking-[0.2em] hover:scale-105 transition-transform"
        >
          GENERATE FULL PDF REPORT
        </button>
        <button 
          onClick={() => setResult(null)} 
          className="bg-transparent border border-white/20 text-white px-10 py-4 rounded-full font-black text-xs tracking-[0.2em] hover:bg-white/10 transition-colors"
        >
          RESET SCANNER
        </button>
      </div>
    </div>
  );
};

  const inputStyles = "w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-red-500 transition-all font-mono text-sm outline-none";

  return (
    <div className="min-h-screen bg-[#050505] text-white relative">
      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0 opacity-30 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 50] }}>
          <DNABackground />
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.2} />
          <Effects>
            <unrealBloomPass threshold={0} strength={0.8} radius={0.5} />
          </Effects>
        </Canvas>
      </div>

      <Header className="no-print relative z-20" />
      
      <main className="container mx-auto px-4 py-12 relative z-10">
        <div className="text-center mb-12">
            <h1 className="text-6xl font-black tracking-tighter italic">
                MEDICAL <span className="text-red-600">ANALYZER</span>
            </h1>
            {apiInfo && <p className="text-gray-500 font-mono text-[10px] mt-2 tracking-[0.5em]">SYSTEM VERSION {apiInfo.version} // CORE: {apiInfo.model}</p>}
        </div>

        {!result && (
          <div className="max-w-4xl mx-auto">
            {/* Tab Selector */}
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 mb-8">
              {['text', 'image', 'both'].map((tab) => (
                <button
                  key={tab}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-red-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                  onClick={() => { setActiveTab(tab); setError(null); }}
                >
                  {tab} 
                </button>
              ))}
            </div>

            {error && <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 rounded-xl mb-8 font-mono text-xs">{error}</div>}

            <Card className="bg-black/60 backdrop-blur-2xl border-white/10 p-8 rounded-3xl">
              {loading ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="font-mono text-xs text-red-500 animate-pulse">DECRYPTING MEDICAL METADATA...</p>
                </div>
              ) : (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (activeTab === 'text') executeAnalysis(() => analyzeMedicalText(textData.report_text));
                  if (activeTab === 'image') executeAnalysis(() => analyzeMedicalImage(imageData.file, imageData.report_text));
                  if (activeTab === 'both') executeAnalysis(() => analyzeMedicalBoth(bothData.file, bothData.report_text));
                }}>
                  {activeTab !== 'text' && (
                    <div className="mb-6">
                      <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Upload Evidence (X-Ray, Scan, Report)</label>
                      <input 
                        type="file" 
                        onChange={(e) => {
                            const file = e.target.files[0];
                            if(activeTab === 'image') setImageData(prev => ({...prev, file}));
                            else setBothData(prev => ({...prev, file}));
                        }}
                        className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-red-600 file:text-white hover:file:bg-red-700 cursor-pointer"
                      />
                    </div>
                  )}
                  
                  <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Patient Notes / Report Text</label>
                  <textarea
                    value={activeTab === 'text' ? textData.report_text : activeTab === 'image' ? imageData.report_text : bothData.report_text}
                    onChange={(e) => {
                        const val = e.target.value;
                        if(activeTab === 'text') setTextData(prev => ({...prev, report_text: val}));
                        else if(activeTab === 'image') setImageData(prev => ({...prev, report_text: val}));
                        else setBothData(prev => ({...prev, report_text: val}));
                    }}
                    className={`${inputStyles} h-48`}
                    placeholder="Enter raw report data or clinical symptoms..."
                  />
                  
                  <Button type="submit" className="w-full mt-8 bg-red-600 hover:bg-red-700 text-white font-black py-4">INITIALIZE DIAGNOSTIC SCAN</Button>
                </form>
              )}
            </Card>
          </div>
        )}

        {renderResult()}
      </main>
    </div>
  );
};

export default MedicalAnalyzer;