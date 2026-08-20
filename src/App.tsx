import React, { useState } from 'react';
import { useSchedulerEngine } from './hooks/useSchedulerEngine';
import { Navbar } from './components/Navbar';
import { ProcessTable } from './components/ProcessTable';
import { GanttChart } from './components/GanttChart';
import { PlaybackControls } from './components/PlaybackControls';
import { MetricsCard } from './components/MetricsCard';
import { ComparisonView } from './components/ComparisonView';
import { CSourceViewer } from './components/CSourceViewer';
import { Play, BarChart2, Cpu } from 'lucide-react';

export const App: React.FC = () => {
  const engine = useSchedulerEngine();
  const [activeTab, setActiveTab] = useState<'simulator' | 'comparison'>('simulator');
  const [colorblindMode, setColorblindMode] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [isSourceModalOpen, setIsSourceModalOpen] = useState<boolean>(false);

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-200`}>
      {/* Navbar Header */}
      <Navbar
        isWasmActive={engine.isWasmActive}
        colorblindMode={colorblindMode}
        toggleColorblindMode={() => setColorblindMode((prev) => !prev)}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode((prev) => !prev)}
        openSourceModal={() => setIsSourceModalOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'simulator'
                ? 'bg-slate-800 text-cyan-400 border border-slate-700 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Interactive Visualizer & Gantt Chart</span>
          </button>

          <button
            onClick={() => setActiveTab('comparison')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'comparison'
                ? 'bg-slate-800 text-cyan-400 border border-slate-700 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Compare All Algorithms Benchmark</span>
          </button>
        </div>

        {/* Tab 1: Interactive Simulator */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            {/* Process Queue & Parameters Configurator */}
            <ProcessTable
              processes={engine.processes}
              addProcess={engine.addProcess}
              updateProcess={engine.updateProcess}
              deleteProcess={engine.deleteProcess}
              randomizeProcesses={engine.randomizeProcesses}
              clearAllProcesses={engine.clearAllProcesses}
              loadPreset={engine.loadPreset}
              algorithm={engine.algorithm}
              setAlgorithm={engine.setAlgorithm}
              timeQuantum={engine.timeQuantum}
              setTimeQuantum={engine.setTimeQuantum}
              csOverhead={engine.csOverhead}
              setCsOverhead={engine.setCsOverhead}
              colorblindMode={colorblindMode}
            />

            {/* Gantt Chart Timeline */}
            <GanttChart
              simulationResult={engine.simulationResult}
              currentTime={engine.currentTime}
              scrubTo={engine.scrubTo}
              colorblindMode={colorblindMode}
            />

            {/* Playback Controls & Live CPU State Inspection */}
            <PlaybackControls
              simulationResult={engine.simulationResult}
              currentTime={engine.currentTime}
              isPlaying={engine.isPlaying}
              playbackSpeed={engine.playbackSpeed}
              setPlaybackSpeed={engine.setPlaybackSpeed}
              togglePlay={engine.togglePlay}
              stepForward={engine.stepForward}
              stepBackward={engine.stepBackward}
              resetPlayback={engine.resetPlayback}
              colorblindMode={colorblindMode}
            />

            {/* Metrics Breakdown Cards */}
            <MetricsCard
              simulationResult={engine.simulationResult}
              colorblindMode={colorblindMode}
            />
          </div>
        )}

        {/* Tab 2: Comparative Analysis */}
        {activeTab === 'comparison' && (
          <ComparisonView runComparison={engine.runComparison} />
        )}
      </main>

      {/* C Source Modal */}
      <CSourceViewer
        isOpen={isSourceModalOpen}
        onClose={() => setIsSourceModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center space-x-1.5">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>CPU Scheduler Pro — Low-Level C99 Simulation Engine & React Visualizer</span>
          </p>
          <p>Strict Academic OS Lab Standard Compliance</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
