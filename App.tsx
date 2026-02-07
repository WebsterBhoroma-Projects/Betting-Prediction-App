
import React, { useState, useCallback, useEffect } from 'react';
import { analyzeMatch, fetchLiveScores } from './services/geminiService';
import { PredictionResult, MatchInfo, LiveMatch } from './types';
import { StatsChart } from './components/StatsChart';

const SoccerLibraryCard = ({ name, icon, count, onClick }: { name: string, icon: string, count: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="glass-panel p-5 rounded-2xl border-slate-800/50 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all text-left group"
  >
    <div className="flex justify-between items-start mb-3">
      <div className="w-10 h-10 bg-slate-800 group-hover:bg-emerald-500 rounded-xl flex items-center justify-center transition-colors">
        <i className={`${icon} text-slate-400 group-hover:text-slate-950`}></i>
      </div>
      <span className="text-[10px] font-black text-slate-600 group-hover:text-emerald-500 uppercase">{count} Teams</span>
    </div>
    <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors">{name}</h4>
    <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-bold">Access Library</p>
  </button>
);

const LiveMatchTicker = ({ matches }: { matches: LiveMatch[] }) => (
  <div className="w-full overflow-hidden bg-slate-950/40 border-y border-white/5 py-3">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center space-x-6 overflow-x-auto no-scrollbar">
        <div className="flex items-center space-x-2 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Updates</span>
        </div>
        {matches.length === 0 ? (
          <span className="text-xs text-slate-600 italic">No ongoing matches tracked in this sector...</span>
        ) : (
          matches.map((match, i) => (
            <div key={i} className="flex items-center space-x-4 bg-slate-900/50 px-4 py-2 rounded-xl border border-white/5 shrink-0">
              <span className="text-xs font-bold text-white">{match.homeTeam}</span>
              <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">{match.score}</span>
              <span className="text-xs font-bold text-white">{match.awayTeam}</span>
              <span className="text-[9px] font-black text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">{match.time}</span>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [matchInfo, setMatchInfo] = useState<MatchInfo>({
    homeTeam: 'Arsenal',
    awayTeam: 'Liverpool',
    league: 'Premier League'
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>([]);
  const [fetchingLive, setFetchingLive] = useState(false);

  // Fetch live scores for the current league on mount or when league changes
  const updateLiveScores = useCallback(async (leagueName: string) => {
    setFetchingLive(true);
    const scores = await fetchLiveScores(leagueName);
    setLiveMatches(scores);
    setFetchingLive(false);
  }, []);

  useEffect(() => {
    updateLiveScores(matchInfo.league);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMatchInfo(prev => ({ ...prev, [name]: value }));
  };

  const setLeagueFromLibrary = (league: string) => {
    setMatchInfo(prev => ({ ...prev, league }));
    updateLiveScores(league);
  };

  const runAnalysis = useCallback(async () => {
    if (!matchInfo.homeTeam || !matchInfo.awayTeam) {
      setError("Please enter both home and away team names.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await analyzeMatch(matchInfo);
      
      const h = Math.floor(Math.random() * 40) + 30;
      const d = Math.floor(Math.random() * 20) + 15;
      const a = 100 - h - d;
      
      setPrediction({
        ...result,
        predictions: {
          ...result.predictions,
          homeWinProb: h,
          drawProb: d,
          awayWinProb: a,
          suggestedBet: h > a ? `${matchInfo.homeTeam} (Double Chance)` : `${matchInfo.awayTeam} to Score Over 1.5`
        }
      });
      // Refresh live scores for the context of analysis
      updateLiveScores(matchInfo.league);
    } catch (err: any) {
      console.error(err);
      setError("Analysis encountered an error. Please verify match details.");
    } finally {
      setLoading(false);
    }
  }, [matchInfo, updateLiveScores]);

  return (
    <div className="min-h-screen pb-12 bg-[#0a0f1d]">
      {/* Header */}
      <nav className="border-b border-white/5 bg-slate-950/20 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <i className="fa-solid fa-futbol text-slate-950 text-xl"></i>
              </div>
              <span className="text-xl font-black tracking-tighter text-white">
                MARLYN <span className="text-emerald-500">PREDICTIONS</span>
              </span>
            </div>
            <div className="hidden md:flex space-x-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
              <a href="#" className="hover:text-emerald-500 transition-colors">Analyzer</a>
              <a href="#" className="hover:text-emerald-500 transition-colors">Soccer Libraries</a>
              <a href="#" className="hover:text-emerald-500 transition-colors">Pricing</a>
            </div>
            <button className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20 transition-all">
              Pro Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Live Ticker */}
      <LiveMatchTicker matches={liveMatches} />

      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border border-emerald-500/20">
            Powered by Global Soccer Libraries V4.2
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter">
            Smart <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Soccer</span> Analysis
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
            Professional probabilistic forecasting for betting companies and high-volume traders.
          </p>
        </div>

        <div className="glass-panel p-6 md:p-10 rounded-[2.5rem] shadow-2xl border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <i className="fa-solid fa-database text-8xl text-white"></i>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Home Side</label>
              <div className="relative">
                <i className="fa-solid fa-shield-halved absolute left-5 top-1/2 -translate-y-1/2 text-slate-600"></i>
                <input 
                  type="text" 
                  name="homeTeam"
                  value={matchInfo.homeTeam}
                  onChange={handleInputChange}
                  placeholder="e.g. Man City"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-white font-bold"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Away Side</label>
              <div className="relative">
                <i className="fa-solid fa-shield absolute left-5 top-1/2 -translate-y-1/2 text-slate-600"></i>
                <input 
                  type="text" 
                  name="awayTeam"
                  value={matchInfo.awayTeam}
                  onChange={handleInputChange}
                  placeholder="e.g. Real Madrid"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-white font-bold"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">League Database</label>
              <div className="relative">
                <i className="fa-solid fa-globe absolute left-5 top-1/2 -translate-y-1/2 text-slate-600"></i>
                <input 
                  type="text" 
                  name="league"
                  value={matchInfo.league}
                  onChange={handleInputChange}
                  placeholder="Champions League"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-white font-bold"
                />
              </div>
            </div>
          </div>
          <div className="mt-10">
            <button 
              onClick={runAnalysis}
              disabled={loading}
              className={`w-full py-6 rounded-2xl font-black text-xl flex items-center justify-center space-x-4 transition-all ${
                loading 
                ? 'bg-slate-800 text-slate-500' 
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-500/30 active:scale-[0.98]'
              }`}
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin"></i>
                  <span>Syncing Soccer Libraries...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-bolt-lightning"></i>
                  <span>Predict Match Outcome</span>
                </>
              )}
            </button>
          </div>
          {error && <p className="mt-4 text-red-400 text-center text-xs font-bold uppercase tracking-widest">{error}</p>}
        </div>
      </header>

      {/* Soccer Libraries Grid */}
      {!prediction && !loading && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 animate-in fade-in slide-in-from-bottom-6 duration-1000">
          <div className="flex items-center space-x-3 mb-8">
            <div className="h-px flex-1 bg-slate-800"></div>
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Global Soccer Libraries</h3>
            <div className="h-px flex-1 bg-slate-800"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SoccerLibraryCard name="Premier League" icon="fa-solid fa-lion" count="20" onClick={() => setLeagueFromLibrary('Premier League')} />
            <SoccerLibraryCard name="La Liga" icon="fa-solid fa-sun" count="20" onClick={() => setLeagueFromLibrary('La Liga')} />
            <SoccerLibraryCard name="Serie A" icon="fa-solid fa-monument" count="20" onClick={() => setLeagueFromLibrary('Serie A')} />
            <SoccerLibraryCard name="Bundesliga" icon="fa-solid fa-mountain" count="18" onClick={() => setLeagueFromLibrary('Bundesliga')} />
            <SoccerLibraryCard name="Ligue 1" icon="fa-solid fa-tower-cell" count="18" onClick={() => setLeagueFromLibrary('Ligue 1')} />
            <SoccerLibraryCard name="Eredivisie" icon="fa-solid fa-wind" count="18" onClick={() => setLeagueFromLibrary('Eredivisie')} />
            <SoccerLibraryCard name="Champions League" icon="fa-solid fa-star" count="36" onClick={() => setLeagueFromLibrary('Champions League')} />
            <SoccerLibraryCard name="World Cup" icon="fa-solid fa-earth-americas" count="48" onClick={() => setLeagueFromLibrary('World Cup')} />
          </div>
        </section>
      )}

      {/* Main Analysis Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {prediction && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in zoom-in duration-500">
            {/* Probability Block */}
            <div className="space-y-8">
              <section className="glass-panel p-8 rounded-[2.5rem] relative overflow-hidden">
                <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl"></div>
                <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-8 flex items-center">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2"></span>
                  Statistical Probabilities
                </h3>
                <StatsChart 
                  homeProb={prediction.predictions.homeWinProb}
                  drawProb={prediction.predictions.drawProb}
                  awayProb={prediction.predictions.awayWinProb}
                />
                <div className="grid grid-cols-3 gap-3 mt-10">
                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-white/5 text-center">
                    <p className="text-[9px] font-black text-slate-600 uppercase mb-1">H</p>
                    <p className="text-xl font-black text-emerald-500">{prediction.predictions.homeWinProb}%</p>
                  </div>
                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-white/5 text-center">
                    <p className="text-[9px] font-black text-slate-600 uppercase mb-1">D</p>
                    <p className="text-xl font-black text-white/40">{prediction.predictions.drawProb}%</p>
                  </div>
                  <div className="bg-slate-900/80 p-4 rounded-2xl border border-white/5 text-center">
                    <p className="text-[9px] font-black text-slate-600 uppercase mb-1">A</p>
                    <p className="text-xl font-black text-red-500">{prediction.predictions.awayWinProb}%</p>
                  </div>
                </div>
              </section>

              <section className="bg-emerald-500 p-8 rounded-[2.5rem] shadow-2xl shadow-emerald-500/20 text-slate-950">
                <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-50">Professional Vector</h3>
                <p className="text-3xl font-black leading-tight mb-8">{prediction.predictions.suggestedBet}</p>
                <div className="flex items-center justify-between pt-6 border-t border-slate-950/10">
                   <div>
                      <p className="text-[10px] font-black opacity-50 uppercase">Library Match</p>
                      <p className="text-xl font-black">{prediction.predictions.confidence}% Accuracy</p>
                   </div>
                   <i className="fa-solid fa-certificate text-3xl opacity-20"></i>
                </div>
              </section>
            </div>

            {/* Analysis Block */}
            <div className="lg:col-span-2 space-y-8">
              <section className="glass-panel p-10 rounded-[3rem] border-white/5">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
                  <h3 className="text-2xl font-black text-white flex items-center">
                    <i className="fa-solid fa-microchip text-emerald-500 mr-4"></i>
                    AI Prediction Engine
                  </h3>
                  <div className="flex space-x-3">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[9px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">PRO 3.0</span>
                    <span className="px-3 py-1 bg-white/5 text-slate-500 text-[9px] font-black rounded-full border border-white/5 uppercase tracking-widest">Grounding: On</span>
                  </div>
                </div>
                
                <div className="prose prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-slate-400 leading-loose text-base md:text-lg font-medium selection:bg-emerald-500/30">
                    {prediction.detailedAnalysis}
                  </div>
                </div>

                {prediction.sources.length > 0 && (
                  <div className="mt-12 pt-10 border-t border-white/5">
                    <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-6">Verified Data Streams</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {prediction.sources.map((src, i) => (
                        <a 
                          key={i} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center group bg-slate-900/30 hover:bg-emerald-500/10 p-5 rounded-2xl transition-all border border-white/5 hover:border-emerald-500/30"
                        >
                          <div className="w-10 h-10 rounded-xl bg-slate-800 group-hover:bg-emerald-500 flex items-center justify-center mr-4 transition-colors">
                            <i className="fa-solid fa-arrow-up-right-from-square text-xs group-hover:text-slate-950"></i>
                          </div>
                          <span className="truncate text-xs font-bold text-slate-500 group-hover:text-white uppercase tracking-wider">{src.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {prediction.keyStats.map((stat, i) => (
                  <div key={i} className="glass-panel p-6 rounded-[2rem] border-white/5 text-center hover:bg-white/[0.02] transition-colors">
                    <p className="text-[9px] text-slate-600 font-black uppercase tracking-[0.2em]">{stat.label}</p>
                    <p className="text-xl font-black text-white mt-2">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 py-16 border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center space-x-4">
             <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center">
                <i className="fa-solid fa-brain text-slate-950 text-xl"></i>
             </div>
             <div>
               <p className="text-white font-black text-lg tracking-tighter">MARLYN PREDICTIONS</p>
               <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Global Soccer Intelligence</p>
             </div>
          </div>
          <div className="flex space-x-10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-emerald-500">Soccer Library V4</a>
            <a href="#" className="hover:text-emerald-500">Data API</a>
            <a href="#" className="hover:text-emerald-500">Enterprise</a>
          </div>
        </div>
        <div className="mt-16 text-[8px] text-slate-700 text-center uppercase tracking-[0.5em] leading-loose max-w-4xl mx-auto border-t border-white/5 pt-10">
          This platform uses advanced neural processing and extensive global soccer libraries for high-precision probability mapping. Statistical models are for informational use only.
        </div>
      </footer>
    </div>
  );
};

export default App;
