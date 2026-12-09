export interface RocketColour {
  id: string;
  name: string;
  body: string;
  trim: string;
  cost: number;
}

export interface Pilot {
  id: string;
  name: string;
  emoji: string;
  cost: number;
}

export const ROCKET_COLOURS: RocketColour[] = [
  { id: 'red', name: 'Rocket Red', body: '#f2f4ff', trim: '#ef4444', cost: 0 },
  { id: 'blue', name: 'Galaxy Blue', body: '#e0f2fe', trim: '#2563eb', cost: 15 },
  { id: 'green', name: 'Alien Green', body: '#dcfce7', trim: '#16a34a', cost: 25 },
  { id: 'purple', name: 'Nebula Purple', body: '#f3e8ff', trim: '#9333ea', cost: 40 },
  { id: 'black', name: 'Black Hole', body: '#334155', trim: '#f97316', cost: 60 },
  { id: 'gold', name: 'Solid Gold', body: '#fde68a', trim: '#b45309', cost: 120 },
];

export const PILOTS: Pilot[] = [
  { id: 'astronaut', name: 'Astronaut', emoji: '🧑‍🚀', cost: 0 },
  { id: 'dog', name: 'Space Dog', emoji: '🐶', cost: 20 },
  { id: 'cat', name: 'Cosmic Cat', emoji: '🐱', cost: 20 },
  { id: 'robot', name: 'Robot', emoji: '🤖', cost: 35 },
  { id: 'alien', name: 'Friendly Alien', emoji: '👽', cost: 50 },
  { id: 'dino', name: 'Dino', emoji: '🦖', cost: 70 },
  { id: 'monkey', name: 'Space Monkey', emoji: '🐵', cost: 90 },
  { id: 'unicorn', name: 'Unicorn', emoji: '🦄', cost: 150 },
];

export function rocketColour(id: string): RocketColour {
  return ROCKET_COLOURS.find((c) => c.id === id) ?? ROCKET_COLOURS[0];
}

export function pilot(id: string): Pilot {
  return PILOTS.find((p) => p.id === id) ?? PILOTS[0];
}
