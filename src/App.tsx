/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Zap, 
  Sun, 
  Battery, 
  ShieldCheck, 
  AlertTriangle, 
  Settings, 
  ArrowUpRight, 
  ArrowDownRight,
  ChevronRight,
  Menu,
  Factory,
  Cpu,
  Truck,
  HardHat,
  Leaf,
  Activity,
  History,
  Sparkles,
  X,
  FileDown
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// --- Types ---
interface EquipmentData {
  id: string;
  name: string;
  code: string;
  consumption: number; // in MW
  status: 'active' | 'warning' | 'idle' | 'offline';
  type: 'mining' | 'processing' | 'logistics';
}

interface EnergySource {
  id: string;
  name: string;
  value: number; // MW
  max: number;
  type: 'grid' | 'solar' | 'battery';
}

// --- Mock Initial Data ---
const INITIAL_EQUIPMENT: EquipmentData[] = [
  { id: '1', name: 'UHDMS Processing', code: 'PRC-01', consumption: 45.2, status: 'active', type: 'processing' },
  { id: '2', name: 'Primary Crusher', code: 'CRSH-02', consumption: 12.8, status: 'warning', type: 'processing' },
  { id: '3', name: 'Hydraulic Shovel', code: 'SHVL-01', consumption: 8.4, status: 'active', type: 'mining' },
  { id: '4', name: 'Haul Truck Fleet', code: 'TRK-04', consumption: 15.1, status: 'active', type: 'mining' },
  { id: '5', name: 'Loading Belt 4', code: 'BLT-04', consumption: 5.3, status: 'offline', type: 'logistics' },
];

const INITIAL_SOURCES: EnergySource[] = [
  { id: 'g1', name: 'Eskom Grid', value: 80, max: 100, type: 'grid' },
  { id: 's1', name: 'Solar Array', value: 25, max: 40, type: 'solar' },
  { id: 'b1', name: 'BESS Unit A', value: 10, max: 60, type: 'battery' },
];

const HISTORICAL_LOGS = [
  { date: '2024-04-20 08:00', grid: 85, solar: 10, battery: 0, load: 95 },
  { date: '2024-04-20 12:00', grid: 45, solar: 38, battery: 20, load: 103 },
  { date: '2024-04-20 16:00', grid: 92, solar: 15, battery: -10, load: 97 },
  { date: '2024-04-20 20:00', grid: 90, solar: 0, battery: -5, load: 85 },
  { date: '2024-04-21 00:00', grid: 70, solar: 0, battery: 10, load: 80 },
];

// --- Components ---

const Header = ({ gridStatus, batteryCritical }: { gridStatus: string; batteryCritical: boolean }) => (
  <header className="h-20 border-b border-border-main bg-bg-card flex items-center justify-between px-6 shrink-0 sticky top-0 z-50">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,230,118,0.4)]">
        <Zap className="w-6 h-6 text-bg-main fill-current" />
      </div>
      <div>
        <h1 className="text-base font-black tracking-tight uppercase text-brand-primary">
          Green Heroes <span className="text-text-secondary font-normal italic ml-1">| Sishen Mine</span>
        </h1>
        <p className="text-[11px] text-text-secondary tracking-[0.3em] uppercase font-bold">Energy Command Center</p>
      </div>
    </div>
    
    <div className="flex items-center gap-6">
      <AnimatePresence>
        {(gridStatus !== 'stable' || batteryCritical) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="flex items-center gap-4 bg-red-600 px-6 py-2.5 rounded-xl shadow-[0_0_30px_rgba(255,82,82,0.4)] animate-pulse"
          >
            <AlertTriangle className="w-6 h-6 text-white stroke-[3px]" />
            <div className="flex flex-col">
              <span className="text-xs font-black text-white uppercase tracking-[0.1em] leading-none">
                {batteryCritical ? 'CRITICAL: BESS DEPLETED' : `ESKOM: ${gridStatus.toUpperCase()}`}
              </span>
              <span className="text-[9px] font-bold text-white/80 uppercase tracking-widest mt-0.5">Immediate Mitigation Required</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="h-8 w-px bg-border-main"></div>
      <div className="text-right hidden sm:block">
        <p className="text-[10px] text-text-secondary uppercase">Live Telemetry</p>
        <p className="text-xs font-mono">{new Date().toLocaleTimeString()}</p>
      </div>
    </div>
  </header>
);

const Footer = () => (
  <footer className="h-8 bg-bg-inner border-t border-border-main px-6 flex items-center justify-between shrink-0">
    <div className="flex items-center gap-6 text-[9px] uppercase tracking-widest text-text-dim">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary"></span>
        Core Systems Healthy
      </div>
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></span>
        Solar Farm A-6 Online
      </div>
      <div className="hidden md:flex items-center gap-2 text-alert-blue">
        <span className="w-1.5 h-1.5 rounded-full bg-alert-blue shrink-0"></span>
        BESS Status: Optimized
      </div>
    </div>
    <div className="text-[9px] text-text-dim uppercase font-bold tracking-widest hidden sm:block">
      Sishen Mine Operations Hub &copy; 2024
    </div>
  </footer>
);

export default function App() {
  const [equipment, setEquipment] = useState<EquipmentData[]>(INITIAL_EQUIPMENT);
  const [sources, setSources] = useState<EnergySource[]>(INITIAL_SOURCES);
  const [gridStatus, setGridStatus] = useState<'stable' | 'unstable' | 'loadshedding'>('unstable');
  const [loadLevel, setLoadLevel] = useState(100);
  const [batteryMode, setBatteryMode] = useState<'charge' | 'discharge' | 'reserve'>('reserve');
  const [logs, setLogs] = useState<string[]>(["Command system hot-swapped", "Hybrid link established"]);
  const [downtimePrevented, setDowntimePrevented] = useState(128.4); // Hours
  const [showHistory, setShowHistory] = useState(false);

  // Simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setSources(current => current.map(s => {
        if (s.type === 'solar') {
          const delta = (Math.random() - 0.5) * 1.5;
          return { ...s, value: Math.max(0, Math.min(s.max, s.value + delta)) };
        }
        if (s.type === 'grid' && gridStatus === 'unstable') {
           return { ...s, value: Math.max(15, s.value + (Math.random() - 0.82) * 8) };
        }
        return s;
      }));

      if (Math.random() > 0.99 && gridStatus === 'stable') {
        setGridStatus('unstable');
        setLogs(prev => [`GRID INSTABILITY: Frequency variance detected`, ...prev.slice(0, 4)]);
      } else if (gridStatus === 'unstable' && Math.random() > 0.8) {
        setGridStatus('stable');
        setLogs(prev => [`GRID RESTORED: Supply frequency locked`, ...prev.slice(0, 4)]);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [gridStatus]);

  const totalDemand = useMemo(() => 
    equipment.reduce((acc, e) => acc + (e.status !== 'offline' ? e.consumption : 0), 0) * (loadLevel / 100),
  [equipment, loadLevel]);

  const totalSupply = useMemo(() => 
    sources.reduce((acc, s) => acc + s.value, 0),
  [sources]);

  const gridValue = sources.find(s => s.type === 'grid')?.value || 0;
  const solarValue = sources.find(s => s.type === 'solar')?.value || 0;
  const batteryValue = sources.find(s => s.type === 'battery')?.value || 0;
  const batteryCritical = (batteryValue / 60) < 0.15;

  // AI Suggestions Logic
  const optimizationSuggestion = useMemo(() => {
    if (gridStatus !== 'stable') {
      return {
        title: "Grid Mitigation Mode",
        advice: "Eskom load volatility detected. Recommend capping global load at 75% and initiating BESS discharge at 25MW to protect UHDMS sensitive units.",
        action: "Deploy Cap 75%",
        color: "text-alert-red"
      };
    }
    if (solarValue > 30) {
      return {
        title: "Yield Surplus Detected",
        advice: "Renewable output is exceeding current BESS charging limits. Suggest increasing processing load to 110% to capitalize on free energy yield.",
        action: "Boost Load 110%",
        color: "text-brand-primary"
      };
    }
    return {
      title: "Optimal Equilibrium",
      advice: "System is in a stable state. Maintain current parameters. BESS is buffering small fluctuations effectively.",
      action: "Status Normal",
      color: "text-text-secondary"
    };
  }, [gridStatus, solarValue]);

  return (
    <div className="h-screen w-full bg-bg-main text-text-primary overflow-hidden flex flex-col font-sans selection:bg-brand-primary/20">
      <Header gridStatus={gridStatus} batteryCritical={batteryCritical} />

      <AnimatePresence>
        {(gridStatus !== 'stable' || batteryCritical) && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-alert-red overflow-hidden relative z-40"
          >
            <div className="p-2 text-center flex justify-center items-center gap-8 overflow-hidden whitespace-nowrap">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 shrink-0">
                  <AlertTriangle size={14} className="text-bg-main animate-bounce" />
                  <span className="text-[10px] font-black uppercase text-bg-main tracking-[0.3em]">
                    System Threat Level: CRITICAL - Initiate Manual Bypass Protocol -
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-y-auto">
        {/* Left Column: Metrics & Storage */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="bg-bg-card border border-border-main p-4 rounded-xl"
            >
              <p className="text-[10px] text-text-secondary uppercase tracking-wider mb-1">Downtime Prevented</p>
              <h2 className="text-2xl font-bold text-brand-primary">{downtimePrevented.toFixed(1)} <span className="text-xs font-normal text-text-secondary italic">Hrs</span></h2>
              <p className="text-[9px] text-text-dim mt-1 uppercase font-bold tracking-tighter">Value Generated YTD</p>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="bg-bg-card border border-border-main p-4 rounded-xl"
            >
              <p className="text-[10px] text-text-secondary uppercase tracking-wider mb-1">GH Saved Cost</p>
              <h2 className="text-2xl font-bold text-brand-primary">R 2.4M</h2>
              <p className="text-[9px] text-text-dim mt-1 uppercase font-bold tracking-tighter">Peak Load Shaving</p>
            </motion.div>
          </div>

          <div className="flex-1 bg-bg-card border border-border-main p-5 rounded-2xl relative overflow-hidden flex flex-col min-h-[400px]">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Sun className="w-32 h-32" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-6 flex items-center gap-2">
              <Battery size={14} className="text-brand-primary" />
              Energy Storage Matrix
            </h3>
            
            <div className="flex items-end gap-6 h-48 mb-8">
              <div className="flex-1 h-full bg-bg-inner rounded-lg relative overflow-hidden group border border-border-main/50">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${(batteryValue / 60) * 100}%` }}
                  className="absolute bottom-0 w-full bg-gradient-to-t from-brand-primary to-brand-accent transition-all duration-1000"
                ></motion.div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-inner/20">
                  <span className="text-3xl font-black">{((batteryValue / 60) * 100).toFixed(0)}%</span>
                  <span className="text-[9px] uppercase font-black tracking-tighter opacity-70">BESS SoC</span>
                </div>
              </div>
              <div className="flex-1 h-full bg-bg-inner rounded-lg relative overflow-hidden group border border-border-main/50">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${(solarValue / 40) * 100}%` }}
                  className="absolute bottom-0 w-full bg-brand-accent transition-all duration-1000 opacity-60"
                ></motion.div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-inner/20">
                  <span className="text-3xl font-black">{solarValue.toFixed(1)}</span>
                  <span className="text-[9px] uppercase font-black tracking-tighter opacity-70">MW Solar In</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 mt-auto">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-secondary uppercase font-bold tracking-widest">Grid Draw Rate</span>
                  <span className="font-mono text-alert-red font-bold">{gridValue.toFixed(1)} MW</span>
                </div>
                <div className="h-1.5 bg-bg-inner rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(gridValue / 100) * 100}%` }}
                    className="h-full bg-alert-red"
                  ></motion.div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-secondary uppercase font-bold tracking-widest">Renewable Share</span>
                  <span className="font-mono text-brand-primary font-bold">{((solarValue / totalSupply) * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-bg-inner rounded-full overflow-hidden border border-border-main/30">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(solarValue / totalSupply) * 100}%` }}
                    className="h-full bg-brand-primary"
                  ></motion.div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-bg-card border border-border-main p-5 rounded-2xl flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2">
              <Activity size={14} className="text-brand-primary" />
              System Intelligence
            </h3>
            <div className="space-y-3 max-h-[140px] overflow-y-auto pr-2">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-2 items-start border-l-2 border-brand-primary/20 pl-3 py-1">
                  <p className="text-[10px] font-medium text-text-dim leading-tight">
                    {log}
                  </p>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setShowHistory(true)}
              className="w-full py-2 bg-bg-inner border border-border-main rounded-xl text-[10px] font-black text-text-secondary hover:text-brand-primary hover:border-brand-primary/50 transition-all uppercase tracking-widest flex items-center justify-center gap-2 outline-none"
            >
              <History size={14} />
              View Consumption History
            </button>
          </div>
        </div>

        {/* Center/Right Column: Orchestration */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <div className="bg-bg-card border border-border-main rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-1">Dynamic Load Orchestration</h3>
                <p className="text-[10px] text-text-dim uppercase font-medium">Real-time Equipment Control Panel</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setBatteryMode('discharge');
                    setLoadLevel(loadLevel - 20);
                    setLogs(prev => ["CRITICAL BYPASS: Switching non-essential load to battery", ...prev.slice(0, 4)]);
                  }}
                  className="px-4 py-2 bg-brand-primary text-bg-main rounded-lg text-[10px] font-black uppercase tracking-widest shadow-[0_0_15px_rgba(0,230,118,0.2)] hover:bg-brand-accent transition-all active:scale-95"
                >
                  Battery Bypass
                </button>
                <button 
                  className="px-4 py-2 bg-bg-inner border border-border-main text-text-secondary rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-text-dim transition-all"
                >
                  Configure
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {equipment.map(e => (
                <motion.div 
                  key={e.id}
                  whileHover={{ y: -2 }}
                  className={cn(
                    "bg-bg-inner border p-3 rounded-xl transition-all",
                    e.status === 'warning' ? "border-amber-500/50" : e.status === 'offline' ? "border-alert-red/30 opacity-50" : "border-border-main"
                  )}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className={cn("text-[10px] font-black uppercase tracking-widest", e.status === 'warning' ? "text-amber-500" : e.status === 'offline' ? "text-alert-red" : "text-text-secondary")}>
                      {e.code}
                    </span>
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      e.status === 'active' ? "bg-brand-primary shadow-[0_0_8px_#00E676]" :
                      e.status === 'warning' ? "bg-amber-500 shadow-[0_0_8px_#F59E0B]" : "bg-alert-red shadow-[0_0_8px_#FF5252]"
                    )}></div>
                  </div>
                  <p className="text-xs font-bold mb-1 truncate uppercase">{e.name}</p>
                  <p className={cn(
                    "text-lg font-mono font-black",
                    e.status === 'offline' ? "text-text-dim" : e.status === 'warning' ? "text-amber-500" : "text-brand-primary"
                  )}>
                    {e.status === 'offline' ? 'OFFLINE' : `${(e.consumption * (loadLevel / 100)).toFixed(1)}` }
                    {e.status !== 'offline' && <span className="text-[10px] ml-1 font-sans">MW</span>}
                  </p>
                  <div className="mt-2 h-1 bg-bg-card rounded-full overflow-hidden">
                    <motion.div 
                      className={cn("h-full", e.status === 'warning' ? "bg-amber-500" : "bg-brand-primary")}
                      initial={{ width: 0 }}
                      animate={{ width: e.status === 'offline' ? 0 : `${(e.consumption / 50) * 100}%` }}
                    ></motion.div>
                  </div>
                </motion.div>
              ))}
              
              {/* Load Control Slider Card */}
              <div className="bg-brand-primary/5 border border-brand-primary/20 p-3 rounded-xl col-span-1 sm:col-span-2 xl:col-span-1 flex flex-col justify-center">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-brand-primary uppercase tracking-[0.2em]">Global Load Adjust</span>
                  <span className="text-xs font-bold text-brand-primary">{loadLevel}%</span>
                </div>
                <input 
                  type="range" min="50" max="150" value={loadLevel} 
                  onChange={(e) => setLoadLevel(parseInt(e.target.value))}
                  className="w-full h-1 bg-bg-inner rounded-full appearance-none accent-brand-primary cursor-pointer mt-1" 
                />
              </div>
            </div>

            {/* AI Optimizer Suggestion */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={optimizationSuggestion.title}
              className="mt-6 bg-bg-inner border border-border-main rounded-2xl p-4 flex gap-4 items-start"
            >
              <div className="p-3 bg-brand-primary/10 rounded-xl">
                <Sparkles size={20} className="text-brand-primary" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="text-xs font-black uppercase tracking-widest text-text-secondary">{optimizationSuggestion.title}</h4>
                  <span className={cn("text-[10px] font-bold uppercase", optimizationSuggestion.color)}>GH Optimizer v2.4</span>
                </div>
                <p className="text-xs text-text-dim mt-1 max-w-2xl leading-relaxed">
                  {optimizationSuggestion.advice}
                </p>
                <div className="mt-3 flex gap-3">
                  <button className="text-[10px] font-black uppercase tracking-widest bg-brand-primary text-bg-main px-3 py-1 rounded-md hover:bg-brand-accent transition-all">
                    {optimizationSuggestion.action}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex-1 bg-bg-card border border-border-main rounded-2xl p-6 flex flex-col shadow-xl min-h-[350px]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                  <Activity size={14} className="text-alert-blue" />
                  Integrated Power Feed
                </h3>
                <p className="text-[10px] text-text-dim uppercase font-medium">Real-time Switching Telemetry</p>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-alert-red"></div>
                  <span className="text-[10px] uppercase font-black text-text-secondary">Grid</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-brand-primary"></div>
                  <span className="text-[10px] uppercase font-black text-text-secondary">Solar</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-alert-blue"></div>
                  <span className="text-[10px] uppercase font-black text-text-secondary">Battery</span>
                </div>
              </div>
            </div>

            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                  { time: '12:00', grid: 82, solar: 20, battery: 5 },
                  { time: '13:00', grid: 65, solar: 35, battery: 8 },
                  { time: '14:00', grid: gridValue, solar: solarValue, battery: batteryValue },
                  { time: '15:00', grid: gridValue * 0.9, solar: solarValue * 1.1, battery: batteryValue * 1.2 },
                ]}>
                  <defs>
                    <linearGradient id="gridGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5252" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#FF5252" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E676" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#00E676" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="bessGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#60A5FA" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2D3034" opacity={0.3} />
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1C1E', border: '1px solid #2D3034', borderRadius: '8px' }} 
                    itemStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                  />
                  <Area type="monotone" dataKey="grid" stroke="#FF5252" fill="url(#gridGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="solar" stroke="#00E676" fill="url(#solarGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="battery" stroke="#60A5FA" fill="url(#bessGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Action Overlay */}
            <div className="absolute bottom-10 right-10 flex flex-col gap-2 scale-90 sm:scale-100 origin-bottom-right">
              <div className="bg-bg-inner border border-border-main rounded-xl p-3 w-48 shadow-2xl backdrop-blur-sm">
                <p className="text-[10px] text-text-secondary uppercase mb-2 font-black tracking-widest">Active Mitigation</p>
                <div className="flex justify-between items-center text-[10px] mb-1">
                  <span className="font-bold opacity-60 uppercase">Load Shedding</span>
                  <span className="text-alert-red font-black">-4.2 MW</span>
                </div>
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold opacity-60 uppercase">BESS Support</span>
                  <span className="text-alert-blue font-black">+8.5 MW</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Historical Logs Modal */}
      <AnimatePresence>
        {showHistory && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowHistory(false)}
               className="absolute inset-0 bg-bg-main/80 backdrop-blur-md"
            ></motion.div>
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative bg-bg-card border border-border-main w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-full"
            >
              <div className="p-6 border-b border-border-main flex justify-between items-center bg-bg-inner/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-primary/10 rounded-lg">
                    <History size={20} className="text-brand-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest">Historical Consumption Telemetry</h3>
                    <p className="text-[10px] text-text-dim uppercase font-bold tracking-tight">Audit Log - Last 24 Hours</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-bg-inner rounded-xl transition-colors text-text-dim hover:text-text-primary"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-main">
                      <th className="py-4 text-[10px] font-black text-text-dim uppercase tracking-widest">Timestamp</th>
                      <th className="py-4 text-[10px] font-black text-text-dim uppercase tracking-widest">Grid (MW)</th>
                      <th className="py-4 text-[10px] font-black text-text-dim uppercase tracking-widest">Solar (MW)</th>
                      <th className="py-4 text-[10px] font-black text-text-dim uppercase tracking-widest">BESS (MW)</th>
                      <th className="py-4 text-[10px] font-black text-text-dim uppercase tracking-widest">Load (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HISTORICAL_LOGS.map((log, i) => (
                      <tr key={i} className="border-b border-border-main/50 hover:bg-bg-inner/30 transition-colors group">
                        <td className="py-4 font-mono text-xs text-text-secondary group-hover:text-brand-primary transition-colors">{log.date}</td>
                        <td className="py-4 font-mono text-xs">{log.grid}</td>
                        <td className="py-4 font-mono text-xs text-brand-primary">{log.solar}</td>
                        <td className="py-4 font-mono text-xs text-alert-blue">{log.battery}</td>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs w-8 italic">{log.load}%</span>
                            <div className="w-20 bg-bg-inner h-1 rounded-full overflow-hidden">
                              <div className="bg-brand-primary h-full" style={{ width: `${log.load}%` }}></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-bg-inner flex justify-between items-center sm:px-6">
                <p className="text-[10px] text-text-dim italic font-medium uppercase tracking-tight">Data source: Sishen Integrated SCADA System</p>
                <button className="flex items-center gap-2 px-4 py-2 bg-text-dim/10 hover:bg-text-dim/20 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">
                  <FileDown size={14} />
                  Export CSV
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
