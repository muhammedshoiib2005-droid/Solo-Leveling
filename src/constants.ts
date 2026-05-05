import { Monster, Rank, Player } from './types';

export const INITIAL_PLAYER: Player = {
  name: 'Sung Jin-Woo',
  level: 1,
  exp: 0,
  maxExp: 100,
  hp: 100,
  maxHp: 100,
  mp: 50,
  maxMp: 50,
  rank: 'E',
  job: 'None',
  stats: {
    strength: 10,
    agility: 10,
    intelligence: 10,
    vitality: 10,
    perception: 10,
  },
  statPoints: 0,
  gold: 0,
};

export const MONSTERS: Monster[] = [
  {
    id: 'goblin',
    name: 'Goblin',
    rank: 'E',
    hp: 30,
    maxHp: 30,
    attack: 5,
    expReward: 20,
    goldReward: 10,
  },
  {
    id: 'wolf',
    name: 'Steel-Fanged Wolf',
    rank: 'E',
    hp: 50,
    maxHp: 50,
    attack: 8,
    expReward: 40,
    goldReward: 25,
  },
  {
    id: 'orc',
    name: 'High Orc Warrior',
    rank: 'B',
    hp: 300,
    maxHp: 300,
    attack: 40,
    expReward: 500,
    goldReward: 500,
  },
  {
    id: 'igris',
    name: 'Blood-Red Commander Igris',
    rank: 'S',
    hp: 2000,
    maxHp: 2000,
    attack: 150,
    expReward: 5000,
    goldReward: 10000,
  }
];

export const RANK_COLORS: Record<Rank, string> = {
  'E': 'text-gray-400',
  'D': 'text-green-400',
  'C': 'text-blue-400',
  'B': 'text-purple-400',
  'A': 'text-orange-400',
  'S': 'text-red-500',
};
