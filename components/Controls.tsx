import React from 'react';
import { Atom, Zap, Share2, Microscope, CircleDashed } from 'lucide-react';
import { StageInfo, ATOM_COLORS } from '../types';

interface ControlsProps {
  progress: number;
  setProgress: (value: number) => void;
  showOrbitals: boolean;
  setShowOrbitals: (show: boolean) => void;
}

const getStageInfo = (progress: number): StageInfo => {
  if (progress < 0.2) {
    return {
      title: "孤立原子状态 (Isolated Atoms)",
      description: "两个氢原子和一个氧原子处于分离状态。不同颜色的云代表不同能级和类型的电子。",
      scientificNote: "氧原子(红色核心)有2对孤对电子(紫色)和2个单价电子(黄色)。氢原子(青色)各携带1个电子。"
    };
  } else if (progress < 0.8) {
    return {
      title: "静电吸引与靠近 (Approaching)",
      description: "氢原子向氧原子未成对的价电子方向靠近，准备进行轨道重叠。",
      scientificNote: "青色的氢电子云与黄色的氧价电子云开始接触，静电引力拉近距离。"
    };
  } else {
    return {
      title: "共价键形成 (Covalent Bonding)",
      description: "氢原子轨道与氧原子轨道重叠，形成稳定的共价键（绿色区域）。",
      scientificNote: "电子云密度在原子核之间最大。黄色和青色电子云融合形成绿色的成键分子轨道。"
    };
  }
};

export const Controls: React.FC<ControlsProps> = ({ progress, setProgress, showOrbitals, setShowOrbitals }) => {
  const info = getStageInfo(progress);

  return (
    <div className="absolute bottom-0 left-0 w-full p-6 z-10 pointer-events-none flex flex-col md:flex-row items-end justify-between gap-6">
      
      {/* Info Panel */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl max-w-lg pointer-events-auto shadow-2xl">
        <div className="flex items-center gap-2 mb-3 text-cyan-400">
          {progress < 0.8 ? <Atom size={24} /> : <Share2 size={24} />}
          <span className="font-bold uppercase tracking-wider text-sm">
            {progress < 0.8 ? 'Atomic Interaction' : 'Bond Formation'}
          </span>
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-2">{info.title}</h1>
        <p className="text-slate-300 mb-4 leading-relaxed">
          {info.description}
        </p>
        
        <div className="bg-slate-800/50 p-3 rounded-lg border-l-4 border-indigo-500 flex gap-3">
          <Microscope className="text-indigo-400 shrink-0 mt-1" size={20} />
          <p className="text-xs text-indigo-200 italic">
            {info.scientificNote}
          </p>
        </div>
      </div>

      {/* Slider Control & Legend */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl w-full md:w-96 pointer-events-auto shadow-2xl flex flex-col gap-4">
        
        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
                <div className="w-3 h-3 rounded-full shadow-[0_0_8px]" style={{backgroundColor: ATOM_COLORS.h, boxShadow: `0 0 5px ${ATOM_COLORS.h}`}}></div> H 电子
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
                <div className="w-3 h-3 rounded-full shadow-[0_0_8px]" style={{backgroundColor: ATOM_COLORS.oBond, boxShadow: `0 0 5px ${ATOM_COLORS.oBond}`}}></div> O 价电子
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
                <div className="w-3 h-3 rounded-full shadow-[0_0_8px]" style={{backgroundColor: ATOM_COLORS.oLone, boxShadow: `0 0 5px ${ATOM_COLORS.oLone}`}}></div> O 孤对电子
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
                <div className="w-3 h-3 rounded-full shadow-[0_0_8px]" style={{backgroundColor: ATOM_COLORS.oCore, boxShadow: `0 0 5px ${ATOM_COLORS.oCore}`}}></div> O 内层
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 col-span-2">
                <div className="w-3 h-3 rounded-full shadow-[0_0_8px]" style={{backgroundColor: ATOM_COLORS.bond, boxShadow: `0 0 5px ${ATOM_COLORS.bond}`}}></div> 共价键 (混合)
            </div>
        </div>

        <div className="h-px bg-slate-700 w-full my-1"></div>

        {/* Toggle Controls */}
        <div className="flex gap-3">
            <button 
                onClick={() => setShowOrbitals(!showOrbitals)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                    showOrbitals 
                    ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                    : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'
                }`}
            >
                <CircleDashed size={16} />
                {showOrbitals ? '隐藏轨道边界' : '显示轨道边界'}
            </button>
        </div>

        <div className="flex justify-between mt-2">
          <span className="text-sm font-medium text-slate-400">反应进度</span>
          <span className="text-sm font-bold text-cyan-400">{Math.round(progress * 100)}%</span>
        </div>
        
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={progress}
          onChange={(e) => setProgress(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 transition-all"
        />
        
        <div className="flex justify-between">
           <button 
             onClick={() => setProgress(0)}
             className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors"
           >
             重置
           </button>
           <button 
             onClick={() => setProgress(1)}
             className="px-3 py-1 text-xs bg-cyan-900/50 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-700 rounded transition-colors flex items-center gap-1"
           >
             <Zap size={12} />
             快速成键
           </button>
        </div>
      </div>
    </div>
  );
};
