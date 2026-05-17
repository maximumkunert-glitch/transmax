export const TEMP_LEVELS = [
  { id: 'low', label: 'Niedrig', range: '150-180°C', color: '#8FB339', desc: 'Schonend garen' },
  { id: 'med', label: 'Mittel', range: '180-220°C', color: '#E8956E', desc: 'Standard, sanftes Anbraten' },
  { id: 'high', label: 'Heiß', range: '220-260°C', color: '#FF8C42', desc: 'Scharf anbraten, Maillard' },
  { id: 'max', label: 'Vollgas', range: '260-300°C', color: '#C73E1D', desc: 'Maximum, perfekte Kruste' },
];

export function getTempLevel(level) {
  return TEMP_LEVELS.find((t) => t.id === level) || TEMP_LEVELS[1];
}
