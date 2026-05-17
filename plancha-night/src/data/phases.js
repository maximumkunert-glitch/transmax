export const PHASES = [
  {
    id: 'preheat',
    label: 'Vorheizen',
    icon: '⏱️',
    color: '#8B8076',
    duration: '15 Min',
    temp: 'max',
    instruction:
      'Plancha auf 300°C vorheizen, mindestens 15 Min. Tropfen-Test: zischt sofort weg = bereit.',
  },
  {
    id: 'sear',
    label: 'Searing',
    icon: '🔥',
    color: '#C73E1D',
    duration: '5-15 Min',
    temp: 'max',
    instruction:
      'Bei voller Hitze: Burger, Steaks, Padrón, Calamari. Schnell durch — Kruste in 90 Sek.!',
  },
  {
    id: 'main',
    label: 'Hauptgang',
    icon: '🥩',
    color: '#FF6B35',
    duration: '15-30 Min',
    temp: 'high',
    instruction:
      'Regler auf 240°C runter (oder Plancha 5 Min. abkühlen lassen). Spieße, Hack, Garnelen.',
  },
  {
    id: 'reset',
    label: 'Reset',
    icon: '💧',
    color: '#4A90A4',
    duration: '5 Min',
    temp: 'med',
    instruction:
      'Eiswasser auf die Platte (zischt!), mit Spachtel abkratzen. Wischen. Regler auf 180°C.',
  },
  {
    id: 'dessert',
    label: 'Dessert',
    icon: '🍰',
    color: '#E8956E',
    duration: '10-20 Min',
    temp: 'low',
    instruction:
      'Bei 160-180°C: Pancakes, Crêpes, French Toast. Mit Restwärme nach Ausschalten auch ok.',
  },
];

export const BGPA_TIPS = [
  { icon: '⏱️', title: '15 Min vorheizen', desc: 'Gusseisen braucht Zeit. Wassertropfen-Test: zischt sofort = bereit.' },
  { icon: '💧', title: 'Eiswasser-Reset', desc: 'Zwischen Gängen: Kelle Wasser drauf, Spachtel rüber. Senkt Temp um 50°C, reinigt gleichzeitig.' },
  { icon: '🐌', title: 'Thermostat reagiert träge', desc: 'Beim Runterdrehen ~3-5 Min. Wartezeit einrechnen. Vor dem Dessert frühzeitig regeln.' },
  { icon: '🧈', title: 'Hitze puffern', desc: 'Großzügig Öl/Butter verwenden — wirkt als Puffer gegen das Anbrennen.' },
  { icon: '📐', title: 'Mitte vs. Rand', desc: 'Heizspirale ist mittig. Ränder sind 50-80°C kühler — perfekt zum Warmhalten.' },
  { icon: '🔌', title: 'Restwärme nutzen', desc: 'Nach Hauptgang ausschalten — Platte hält 15 Min. genug Hitze für Pancakes/Crêpes.' },
];
