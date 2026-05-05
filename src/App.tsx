import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Zap, 
  Sword, 
  Brain, 
  Activity, 
  Eye, 
  Trophy, 
  Scroll, 
  Users, 
  LayoutDashboard,
  ChevronRight,
  Plus,
  Skull,
  Flame,
  User,
  LogOut
} from 'lucide-react';
import { cn } from './lib/utils';
import { Player, Monster, Shadow, GameState, Rank } from './types';
import { INITIAL_PLAYER, MONSTERS, RANK_COLORS } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    player: INITIAL_PLAYER,
    isFighting: false,
    currentMonster: null,
    logs: ['[System] Welcome, Hunter. The portal is opening.'],
    shadowArmy: [],
    inventory: [],
  });

  const [activeTab, setActiveTab] = useState<'status' | 'dungeon' | 'inventory' | 'shadows'>('status');
  const [battleAnimation, setBattleAnimation] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [gameState.logs]);

  const [extractionMonster, setExtractionMonster] = useState<Monster | null>(null);

  const addLog = (message: string) => {
    setGameState(prev => ({
      ...prev,
      logs: [...prev.logs, message].slice(-50)
    }));
  };

  const rest = () => {
    if (gameState.player.gold < 10) {
      addLog('[System] Insufficient gold for rest (Min: 10 G).');
      return;
    }
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        hp: prev.player.maxHp,
        mp: prev.player.maxMp,
        gold: prev.player.gold - 10,
      }
    }));
    addLog('[System] You have rested. HP and MP restored.');
  };

  const handleStatIncrease = (stat: keyof Player['stats']) => {
    if (gameState.player.statPoints > 0) {
      setGameState(prev => {
        const newStats = { ...prev.player.stats, [stat]: prev.player.stats[stat] + 1 };
        // Potential side effects
        let newMaxHp = prev.player.maxHp;
        let newMaxMp = prev.player.maxMp;
        if (stat === 'vitality') newMaxHp += 20;
        if (stat === 'intelligence') newMaxMp += 10;

        return {
          ...prev,
          player: {
            ...prev.player,
            stats: newStats,
            statPoints: prev.player.statPoints - 1,
            maxHp: newMaxHp,
            maxMp: newMaxMp,
            hp: stat === 'vitality' ? prev.player.hp + 20 : prev.player.hp,
            mp: stat === 'intelligence' ? prev.player.mp + 10 : prev.player.mp,
          }
        };
      });
      addLog(`[System] Stat Increased: ${stat.toUpperCase()}`);
    }
  };

  const startFight = (monster: Monster) => {
    setGameState(prev => ({
      ...prev,
      isFighting: true,
      currentMonster: { ...monster },
    }));
    setActiveTab('dungeon');
    addLog(`[System] Encountered ${monster.rank}-rank monster: ${monster.name}`);
  };

  const attack = useCallback(() => {
    if (!gameState.currentMonster || !gameState.isFighting) return;

    setBattleAnimation('player-attack');
    setTimeout(() => setBattleAnimation(null), 300);

    const playerDamage = Math.floor(gameState.player.stats.strength * 1.5 + (gameState.player.level * 2));
    const monsterDamage = Math.floor(gameState.currentMonster.attack);

    setGameState(prev => {
      if (!prev.currentMonster) return prev;

      const newMonsterHp = Math.max(0, prev.currentMonster.hp - playerDamage);
      const newPlayerHp = Math.max(0, prev.player.hp - monsterDamage);

      if (newMonsterHp === 0) {
        // Monster defeated
        const defeatedMonster = prev.currentMonster!;
        const newExp = prev.player.exp + defeatedMonster.expReward;
        let finalLevel = prev.player.level;
        let finalMaxExp = prev.player.maxExp;
        let finalStatPoints = prev.player.statPoints;
        let finalExp = newExp;

        while (finalExp >= finalMaxExp) {
          finalExp -= finalMaxExp;
          finalLevel += 1;
          finalMaxExp = Math.floor(finalMaxExp * 1.2);
          finalStatPoints += 5;
        }

        setTimeout(() => {
           addLog(`[System] ${defeatedMonster.name} defeated! +${defeatedMonster.expReward} EXP, +${defeatedMonster.goldReward} Gold.`);
           if (finalLevel > prev.player.level) {
             addLog(`[System] LEVEL UP! You are now level ${finalLevel}. +5 Stat Points.`);
           }
           if (['B', 'A', 'S'].includes(defeatedMonster.rank)) {
             setExtractionMonster(defeatedMonster);
           }
        }, 100);

        return {
          ...prev,
          isFighting: false,
          currentMonster: null,
          player: {
            ...prev.player,
            exp: finalExp,
            level: finalLevel,
            maxExp: finalMaxExp,
            statPoints: finalStatPoints,
            gold: prev.player.gold + defeatedMonster.goldReward,
            hp: Math.min(prev.player.maxHp, prev.player.hp + 10), // Small heal on victory
          }
        };
      }

      if (newPlayerHp === 0) {
        // Player defeated
        setTimeout(() => addLog('[System] You have been defeated. Retreating...'), 100);
        return {
          ...prev,
          isFighting: false,
          currentMonster: null,
          player: {
            ...prev.player,
            hp: 1, // Minimum HP
          }
        };
      }

      return {
        ...prev,
        currentMonster: { ...prev.currentMonster, hp: newMonsterHp },
        player: { ...prev.player, hp: newPlayerHp },
      };
    });
  }, [gameState.currentMonster, gameState.isFighting, gameState.player]);

  const arise = (monster: Monster) => {
    if (gameState.player.stats.intelligence < 20) {
      addLog('[System] Your intelligence is too low to extract shadow.');
      return;
    }
    
    setGameState(prev => {
      const newShadow: Shadow = {
          id: `shadow-${Date.now()}`,
          name: monster.name,
          rank: monster.rank,
          type: 'Soldier',
          attack: Math.floor(monster.attack * 0.7)
      };
      return {
          ...prev,
          shadowArmy: [...prev.shadowArmy, newShadow]
      };
    });
    addLog(`[System] Shadow Extracted: ${monster.name}. "Arise."`);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden font-sans">
      {/* HUD Bar */}
      <header className="bento-card rounded-none border-t-0 border-x-0 p-6 flex justify-between items-center z-50 bg-bento-dark/80">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-gradient-cyan italic leading-none">
            {gameState.player.name.toUpperCase()}
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-bento-cyan uppercase font-bold mt-1">
            Shadow Monarch • Level {gameState.player.level}
          </p>
        </div>

        <div className="flex gap-8 items-center">
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Rank</p>
            <p className="text-4xl font-black text-bento-cyan italic">{gameState.player.rank}</p>
          </div>
          
          <div className="w-48 space-y-2">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold">
                <span>HP</span>
                <span className="text-bento-cyan">{gameState.player.hp.toLocaleString()} / {gameState.player.maxHp.toLocaleString()}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(gameState.player.hp / gameState.player.maxHp) * 100}%` }}
                    className="h-full bg-gradient-to-r from-bento-blue to-bento-cyan"
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400">
                <span>MP</span>
                <span className="text-bento-purple">{gameState.player.mp.toLocaleString()} / {gameState.player.maxMp.toLocaleString()}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(gameState.player.mp / gameState.player.maxMp) * 100}%` }}
                    className="h-full bg-gradient-to-r from-bento-purple to-indigo-400"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
             <button 
                onClick={rest}
                className="bento-button border border-green-500/30 text-green-400 hover:border-green-400"
             >
                Rest (10G)
             </button>
             <button className="bento-button bento-button-primary">
                Leave
             </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <nav className="w-16 md:w-64 border-r border-white/5 bg-bento-dark/40 flex flex-col items-center md:items-stretch overflow-y-auto">
          {[
            { id: 'status', label: 'Status & Stats', icon: LayoutDashboard },
            { id: 'dungeon', label: 'Instance Dungeon', icon: Skull },
            { id: 'inventory', label: 'Inventory', icon: Trophy },
            { id: 'shadows', label: 'Shadow Army', icon: Users },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "group relative p-6 flex items-center gap-4 transition-all duration-300 skew-x-[-12deg] mx-2 my-1 rounded",
                activeTab === item.id 
                  ? "bg-bento-cyan text-black" 
                  : "text-slate-500 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon size={20} className="skew-x-[12deg]" />
              <span className="hidden md:block text-xs uppercase font-black tracking-widest skew-x-[12deg]">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Dynamic Content Area */}
        <section className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'status' && (
              <motion.div 
                key="status"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-6xl mx-auto grid grid-cols-12 grid-rows-6 gap-4 h-[700px]"
              >
                {/* Character Portrait Card */}
                <div className="col-span-4 row-span-4 bento-card bento-card-active relative group">
                  <div className="absolute inset-0 bg-gradient-to-t from-bento-blue/20 to-transparent opacity-50"></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                     <User size={240} className="text-white" />
                  </div>
                  
                  <div className="absolute bottom-6 left-6">
                    <span className="px-3 py-1 bg-bento-cyan text-black text-[10px] font-black rounded mb-2 inline-block uppercase tracking-wider">
                      {gameState.player.job === 'None' ? 'Awakened Hunter' : gameState.player.job}
                    </span>
                    <p className="text-3xl font-black italic leading-tight uppercase tracking-tighter">
                      Ego: Shadow<br/>Monarch Form
                    </p>
                  </div>

                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 h-4/5 border border-bento-cyan/10 rounded-full animate-pulse"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/5 h-3/5 border border-bento-cyan/20 rounded-full"></div>
                </div>

                {/* Main Stats (Strength/Agility) */}
                <div className="col-span-4 row-span-2 bento-card p-6 flex flex-col justify-between group">
                  <div>
                    <h3 className="text-[10px] uppercase tracking-widest text-slate-500 flex justify-between items-center">
                      Strength
                      {gameState.player.statPoints > 0 && (
                        <button onClick={() => handleStatIncrease('strength')} className="text-bento-cyan hover:scale-110 transition-transform"><Plus size={14}/></button>
                      )}
                    </h3>
                    <p className="text-5xl font-black italic mt-2">{gameState.player.stats.strength}</p>
                  </div>
                  <div className="h-1 bg-bento-cyan/20 w-full rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(gameState.player.stats.strength / 200) * 100}%` }}
                        className="h-full bg-bento-cyan shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                    />
                  </div>
                </div>

                <div className="col-span-4 row-span-2 bento-card p-6 flex flex-col justify-between group">
                  <div>
                    <h3 className="text-[10px] uppercase tracking-widest text-slate-500 flex justify-between items-center">
                      Agility
                      {gameState.player.statPoints > 0 && (
                        <button onClick={() => handleStatIncrease('agility')} className="text-bento-blue hover:scale-110 transition-transform"><Plus size={14}/></button>
                      )}
                    </h3>
                    <p className="text-5xl font-black italic mt-2">{gameState.player.stats.agility}</p>
                  </div>
                  <div className="h-1 bg-bento-blue/20 w-full rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(gameState.player.stats.agility / 200) * 100}%` }}
                        className="h-full bg-bento-blue shadow-[0_0_12px_rgba(37,99,235,0.6)]"
                    />
                  </div>
                </div>

                {/* Sub Stats Grid */}
                <div className="col-span-2 row-span-2 bento-card p-4 flex flex-col justify-between">
                   <h3 className="text-[10px] uppercase tracking-widest text-slate-500">Vitality</h3>
                   <p className="text-3xl font-black italic">{gameState.player.stats.vitality}</p>
                   {gameState.player.statPoints > 0 && (
                     <button onClick={() => handleStatIncrease('vitality')} className="text-red-400 self-end"><Plus size={16}/></button>
                   )}
                </div>

                <div className="col-span-2 row-span-2 bento-card p-4 flex flex-col justify-between">
                   <h3 className="text-[10px] uppercase tracking-widest text-slate-500">Sense</h3>
                   <p className="text-3xl font-black italic">{gameState.player.stats.perception}</p>
                   {gameState.player.statPoints > 0 && (
                     <button onClick={() => handleStatIncrease('perception')} className="text-emerald-400 self-end"><Plus size={16}/></button>
                   )}
                </div>

                <div className="col-span-4 row-span-2 bento-card p-6 flex flex-col justify-between">
                   <div>
                     <h3 className="text-[10px] uppercase tracking-widest text-slate-500">Intelligence</h3>
                     <p className="text-4xl font-black italic mt-1">{gameState.player.stats.intelligence}</p>
                   </div>
                   <div className="h-1 bg-bento-purple/20 w-full rounded-full overflow-hidden">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(gameState.player.stats.intelligence / 200) * 100}%` }}
                        className="h-full bg-bento-purple"
                     />
                   </div>
                   {gameState.player.statPoints > 0 && (
                     <button onClick={() => handleStatIncrease('intelligence')} className="text-bento-purple self-end -mt-8"><Plus size={20}/></button>
                   )}
                </div>

                {/* Quest / Experience Info */}
                <div className="col-span-4 row-span-2 bento-card p-6 border-bento-cyan/10">
                   <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-4">Level Up Progress</h3>
                   <div className="flex justify-between items-end mb-2">
                      <p className="text-sm font-bold text-bento-cyan">Level {gameState.player.level}</p>
                      <p className="text-xs font-mono">{Math.floor(gameState.player.exp)} / {gameState.player.maxExp}</p>
                   </div>
                   <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-bento-cyan to-bento-blue"
                        animate={{ width: `${(gameState.player.exp / gameState.player.maxExp) * 100}%` }}
                      />
                   </div>
                   <p className="text-[9px] text-slate-500 mt-4 uppercase tracking-[0.2em]">Next milestone: +5 Stat Points</p>
                </div>
              </motion.div>
            )}            {activeTab === 'dungeon' && (
              <motion.div 
                key="dungeon"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto h-full flex flex-col gap-6"
              >
                {extractionMonster ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                     <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-12 bento-card bento-card-active flex flex-col items-center text-center space-y-6 border-bento-purple/50 shadow-[0_0_40px_rgba(147,51,234,0.2)]"
                     >
                        <div className="relative">
                           <Flame size={100} className="text-bento-purple animate-pulse" />
                           <div className="absolute inset-0 bg-bento-purple/20 blur-2xl rounded-full"></div>
                        </div>
                        <div>
                          <h2 className="text-4xl font-black italic uppercase italic tracking-tighter text-bento-purple text-gradient-cyan">Shadow Extraction</h2>
                          <p className="text-slate-400 mt-2">Dying mana detected from {extractionMonster.name}.</p>
                        </div>
                        <div className="flex gap-4">
                           <button 
                              onClick={() => {
                                 arise(extractionMonster);
                                 setExtractionMonster(null);
                              }}
                              className="px-10 py-4 bg-bento-purple/20 border border-bento-purple/50 text-bento-purple font-black italic hover:bg-bento-purple/40 transition-all uppercase tracking-[0.3em] rounded skew-x-[-12deg]"
                           >
                              Arise.
                           </button>
                           <button 
                              onClick={() => setExtractionMonster(null)}
                              className="px-10 py-4 border border-slate-700 text-slate-500 font-black italic hover:bg-slate-800 transition-all uppercase tracking-[0.3em] rounded skew-x-[-12deg]"
                           >
                              Release
                           </button>
                        </div>
                     </motion.div>
                  </div>
                ) : !gameState.isFighting ? (
                  <div className="grid grid-cols-12 gap-4 h-full">
                    {MONSTERS.map((monster, i) => (
                      <div 
                        key={monster.id} 
                        className={cn(
                          "bento-card group flex flex-col justify-between p-6 cursor-pointer hover:border-bento-cyan/50",
                          i === 0 ? "col-span-8 row-span-2" : i === 1 ? "col-span-4 row-span-2" : "col-span-4 row-span-2"
                        )}
                        onClick={() => startFight(monster)}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className={cn("text-[10px] uppercase font-bold tracking-widest", RANK_COLORS[monster.rank])}>
                              Rank {monster.rank} Gate
                            </span>
                            <h4 className="text-2xl font-black italic uppercase tracking-tighter mt-1">{monster.name}</h4>
                          </div>
                          <Skull className={cn("opacity-20 group-hover:opacity-100 transition-opacity", RANK_COLORS[monster.rank])} size={32} />
                        </div>
                        
                        <div className="flex justify-between items-end">
                           <div className="space-y-1 text-[10px] text-slate-500 uppercase tracking-wider">
                              <p>Rewards: {monster.expReward} EXP / {monster.goldReward} G</p>
                              <p>Threat Level: {monster.rank === 'S' ? 'Extreme' : 'Moderate'}</p>
                           </div>
                           <button className="bento-button bento-button-primary scale-110">
                              ENTER
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.3em]">{gameState.currentMonster?.rank}-Rank Instance Dungeon</span>
                          <h2 className="text-3xl font-black italic tracking-tighter text-red-500 uppercase flex items-center gap-2">
                             BOSS RAID
                          </h2>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest">GATE TIMEOUT</p>
                          <p className="text-2xl font-mono text-bento-cyan italic">01:59:59</p>
                        </div>
                    </div>

                    <div className="flex-1 bento-card relative flex flex-col items-center justify-center overflow-hidden border-red-500/10 h-[500px]">
                       <div className="absolute inset-0 bg-gradient-to-br from-red-900/10 via-bento-dark to-bento-dark/80" />
                       
                       <div className="relative z-10 w-full max-w-4xl px-12 py-12 flex flex-col items-center justify-center gap-8">
                         {/* Monster Sprite Area */}
                         <div className="relative flex flex-col items-center">
                            <motion.div
                                animate={battleAnimation === 'player-attack' ? { x: [0, 20, -10, 0], scale: [1, 1.05, 1] } : {}}
                                className="relative flex flex-col items-center"
                            >
                               <div className="absolute inset-0 bg-red-500/10 blur-3xl rounded-full scale-150 animate-pulse"></div>
                               <Skull size={140} className={cn("drop-shadow-[0_0_30px_rgba(239,68,68,0.4)]", RANK_COLORS[gameState.currentMonster?.rank || 'E'])} />
                               
                               <div className="mt-8 text-center w-80">
                                  <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-4">{gameState.currentMonster?.name}</h3>
                                  <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] uppercase font-bold text-red-500/80 mb-1">
                                       <span>Boss Vitality</span>
                                       <span>{Math.floor((gameState.currentMonster?.hp || 0) / (gameState.currentMonster?.maxHp || 1) * 100)}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-900 border border-white/5 rounded-full overflow-hidden">
                                       <motion.div 
                                          className="h-full bg-gradient-to-r from-red-600 to-orange-500"
                                          animate={{ width: `${(gameState.currentMonster?.hp || 0) / (gameState.currentMonster?.maxHp || 1) * 100}%` }}
                                       />
                                    </div>
                                  </div>
                               </div>
                            </motion.div>
                         </div>

                         {/* Battle Controls */}
                         <div className="grid grid-cols-2 gap-6 w-full max-w-md">
                            <button 
                                onClick={attack}
                                className="group h-16 bento-card border-bento-cyan/40 bg-bento-cyan/5 flex items-center justify-center gap-4 hover:bg-bento-cyan/20 transition-all font-black italic uppercase tracking-[0.2em] text-xl text-bento-cyan"
                            >
                               <Sword size={24} />
                               ATTACK
                            </button>
                            <button className="group h-16 bento-card border-bento-purple/40 bg-bento-purple/5 flex items-center justify-center gap-4 hover:bg-bento-purple/20 transition-all font-black italic uppercase tracking-[0.2em] text-xl text-bento-purple">
                               <Shield size={24} />
                               SKILLS
                            </button>
                         </div>
                       </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
            {activeTab === 'shadows' && (
              <motion.div 
                key="shadows"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                <div className="flex justify-between items-center bg-slate-900/40 border border-slate-800 p-8 bento-card">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-bento-purple/20 border border-bento-purple/30 flex items-center justify-center rounded-lg">
                       <Users className="text-bento-purple" size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-bento-purple to-indigo-400">Shadow Army</h2>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">"Protect the Monarch at all costs."</p>
                    </div>
                  </div>
                  <span className="text-xs bg-slate-800 px-3 py-1 rounded text-white font-bold">{gameState.shadowArmy.length} Units</span>
                </div>

                {gameState.shadowArmy.length === 0 ? (
                   <div className="h-64 bento-card flex flex-col items-center justify-center text-slate-700">
                      <Users size={64} className="mb-4 opacity-20" />
                      <p className="uppercase font-black tracking-[0.3em] text-sm italic">Soldier List Empty</p>
                      <p className="text-[10px] mt-2 font-bold">Defeat bosses and use Shadow Extraction.</p>
                   </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {gameState.shadowArmy.map(shadow => (
                      <div key={shadow.id} className="bento-card p-4 flex items-center justify-between group bg-white/5 border-white/5 hover:border-bento-purple/30">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-purple-900/30 border border-purple-500/30 flex items-center justify-center rounded-lg">
                             <Flame size={20} className="text-purple-400" />
                          </div>
                          <div>
                            <p className="text-sm font-black uppercase italic tracking-widest text-slate-200">{shadow.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase">General Grade • Rank {shadow.rank}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase text-slate-500">Output</p>
                          <p className="font-mono text-bento-purple font-black">+{shadow.attack}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
            
            {activeTab === 'inventory' && (
              <motion.div 
                key="inventory"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                   {Array.from({ length: 48 }).map((_, i) => (
                     <div key={i} className="aspect-square bento-card bg-slate-900/20 border-slate-800 flex items-center justify-center group cursor-pointer hover:border-bento-cyan/30 transition-all">
                        {i === 0 && <Sword size={32} className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]" />}
                        {i === 1 && <Shield size={32} className="text-slate-600 opacity-30" />}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-end justify-end p-1">
                           <span className="text-[8px] text-slate-600 font-bold">{i < 9 ? `0${i+1}` : i+1}</span>
                        </div>
                     </div>
                   ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* System Log Console */}
        <aside className="hidden lg:flex w-80 bg-black/80 border-l border-white/5 flex-col">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-[10px] uppercase font-black text-white/40 tracking-[0.2em] flex items-center gap-2">
              <Scroll size={12} /> System Communication
            </h3>
          </div>
          <div 
            ref={scrollRef}
            className="flex-1 p-4 font-mono text-[10px] overflow-y-auto space-y-2"
          >
            {gameState.logs.map((log, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                    "leading-relaxed",
                    log.includes('LEVEL UP') ? "text-yellow-400 font-bold" : 
                    log.includes('defeated') ? "text-green-400" :
                    log.includes('Hunter') ? "text-system-blue" : "text-white/60"
                )}
              >
                {log}
              </motion.div>
            ))}
          </div>
        </aside>
      </main>
    </div>
  );
}
