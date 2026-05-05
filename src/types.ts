export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface Stats {
  strength: number;
  agility: number;
  intelligence: number;
  vitality: number;
  perception: number;
}

export interface Player {
  name: string;
  level: number;
  exp: number;
  maxExp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  rank: Rank;
  job: string;
  stats: Stats;
  statPoints: number;
  gold: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  manaCost: number;
  cooldown: number;
  type: 'active' | 'passive';
  effect: (player: Player) => Partial<Player>;
}

export interface Monster {
  id: string;
  name: string;
  rank: Rank;
  hp: number;
  maxHp: number;
  attack: number;
  expReward: number;
  goldReward: number;
  image?: string;
}

export interface Shadow {
  id: string;
  name: string;
  rank: Rank;
  type: string;
  attack: number;
}

export interface GameState {
  player: Player;
  isFighting: boolean;
  currentMonster: Monster | null;
  logs: string[];
  shadowArmy: Shadow[];
  inventory: any[];
}
