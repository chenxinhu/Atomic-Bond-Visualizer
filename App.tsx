import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { Controls } from './components/Controls';
import { Info } from 'lucide-react';

const App: React.FC = () => {
  const [progress, setProgress] = useState<number>(0.5);
  const [showOrbitals, setShowOrbitals] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(true);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950 selection:bg-cyan-500/30 text-slate-200 font-sans">
      
      {/* Header Overlay */}
      <header className="absolute top-0 left-0 w-full p-6 z-10 flex justify-between items-start pointer-events-none">
        <div>
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            H₂O 分子成键模拟
          </h1>
          <p className="text-sm text-slate-400 mt-1">Interactive Electron Cloud Visualizer</p>
        </div>

        <button 
          onClick={() => setShowHelp(!showHelp)}
          className="pointer-events-auto p-2 bg-slate-800/50 hover:bg-slate-700/50 backdrop-blur-sm rounded-full transition-all text-slate-300 hover:text-white border border-white/10"
        >
          <Info size={20} />
        </button>
      </header>

      {/* Help Modal / Tooltip */}
      {showHelp && (
        <div className="absolute top-20 right-6 w-64 bg-black/80 backdrop-blur-md border border-slate-700 p-4 rounded-lg z-20 text-sm shadow-xl">
            <h3 className="font-bold text-white mb-2">操作指南</h3>
            <ul className="space-y-2 text-slate-300 list-disc pl-4">
                <li>拖动下方滑块控制成键过程。</li>
                <li>左键拖动旋转视角。</li>
                <li>滚轮缩放视图。</li>
                <li>点击"显示轨道"查看电子活动范围边界。</li>
                <li>观察电子云（虚影）的融合过程。</li>
            </ul>
            <button 
                onClick={() => setShowHelp(false)}
                className="mt-3 text-xs text-cyan-400 hover:text-cyan-300 underline"
            >
                关闭提示
            </button>
        </div>
      )}

      {/* 3D Scene Layer */}
      <Scene progress={progress} showOrbitals={showOrbitals} />

      {/* Controls Layer */}
      <Controls 
        progress={progress} 
        setProgress={setProgress} 
        showOrbitals={showOrbitals}
        setShowOrbitals={setShowOrbitals}
      />
      
    </div>
  );
};

export default App;