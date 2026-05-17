// PLANCHA NIGHT v3 — Beeketal BGP-a (50-300°C, 3000W, Gusseisen 55x35cm)
import React, { useState, useEffect, useMemo } from 'react';
import { Flame, ShoppingCart, ChefHat, Plus, Check, X, Clock, Users, Trash2, ChevronDown, Minus, RotateCcw, Utensils, Timer, Sparkles, CircleDot, Thermometer, Droplets, AlertTriangle } from 'lucide-react';

const COURSES = {
  vorspeise: { id: 'vorspeise', label: 'Vorspeise', short: 'Vorspeise', icon: '🥄', color: '#8FB339' },
  hauptspeise: { id: 'hauptspeise', label: 'Hauptspeise', short: 'Hauptgang', icon: '🥩', color: '#FF6B35' },
  nachspeise: { id: 'nachspeise', label: 'Nachspeise', short: 'Dessert', icon: '🍰', color: '#E8956E' },
};

const TEMP_LEVELS = [
  { id: 'low', label: 'Niedrig', range: '150-180°C', color: '#8FB339', desc: 'Schonend garen' },
  { id: 'med', label: 'Mittel', range: '180-220°C', color: '#E8956E', desc: 'Standard, sanftes Anbraten' },
  { id: 'high', label: 'Heiß', range: '220-260°C', color: '#FF8C42', desc: 'Scharf anbraten, Maillard' },
  { id: 'max', label: 'Vollgas', range: '260-300°C', color: '#C73E1D', desc: 'Maximum, perfekte Kruste' },
];

const PHASES = [
  { id: 'preheat', label: 'Vorheizen', icon: '⏱️', color: '#8B8076', duration: '15 Min', temp: 'max',
    instruction: 'Plancha auf 300°C vorheizen, mindestens 15 Min. Tropfen-Test: zischt sofort weg = bereit.' },
  { id: 'sear', label: 'Searing', icon: '🔥', color: '#C73E1D', duration: '5-15 Min', temp: 'max',
    instruction: 'Bei voller Hitze: Burger, Steaks, Padrón, Calamari. Schnell durch — Kruste in 90 Sek.!' },
  { id: 'main', label: 'Hauptgang', icon: '🥩', color: '#FF6B35', duration: '15-30 Min', temp: 'high',
    instruction: 'Regler auf 240°C runter (oder Plancha 5 Min. abkühlen lassen). Spieße, Hack, Garnelen.' },
  { id: 'reset', label: 'Reset', icon: '💧', color: '#4A90A4', duration: '5 Min', temp: 'med',
    instruction: 'Eiswasser auf die Platte (zischt!), mit Spachtel abkratzen. Wischen. Regler auf 180°C.' },
  { id: 'dessert', label: 'Dessert', icon: '🍰', color: '#E8956E', duration: '10-20 Min', temp: 'low',
    instruction: 'Bei 160-180°C: Pancakes, Crêpes, French Toast. Mit Restwärme nach Ausschalten auch ok.' },
];

const RECIPES = [
  // ─── VORSPEISEN (8) ───
  { id: 'gambas-ajillo', course: 'vorspeise', title: 'Gambas al Ajillo', origin: 'Spanien · Andalusien', emoji: '🦐', temp: 240, tempLevel: 'high', baseServings: 4, prepTime: '10 Min', cookTime: '5 Min',
    ingredients: [
      { key: 'garnelen', name: 'Garnelen (roh, geschält)', amount: 500, unit: 'g', category: 'Fleisch' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 6, unit: 'Stk', category: 'Gemüse' },
      { key: 'chili-rot', name: 'Chili (rot)', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 6, unit: 'EL', category: 'Sonstiges' },
      { key: 'petersilie', name: 'Petersilie', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'zitrone', name: 'Zitronen', amount: 1, unit: 'Stk', category: 'Obst' },
      { key: 'baguette', name: 'Baguette', amount: 1, unit: 'Stk', category: 'Backwaren' },
    ],
    steps: ['Knoblauch in Scheiben, Chili in Ringe, Garnelen entdarmen.', 'Plancha auf 240°C, Öl drauf, Knoblauch + Chili 30 Sek.', 'Garnelen 1,5 Min. pro Seite — bis rosa.', 'Petersilie + Zitrone drüber.', 'Mit Baguette zum Tunken.'],
    tip: 'Knoblauch nicht verbrennen — wird sonst bitter!' },

  { id: 'jakobsmuscheln', course: 'vorspeise', title: 'Jakobsmuscheln Brown Butter', origin: 'Frankreich · Bistro', emoji: '🐚', temp: 250, tempLevel: 'high', baseServings: 4, prepTime: '5 Min', cookTime: '5 Min',
    ingredients: [
      { key: 'jakobsmuscheln', name: 'Jakobsmuscheln', amount: 12, unit: 'Stk', category: 'Fleisch' },
      { key: 'butter', name: 'Butter', amount: 100, unit: 'g', category: 'Kühl' },
      { key: 'salbei', name: 'Salbeiblätter', amount: 10, unit: 'Stk', category: 'Gemüse' },
      { key: 'zitrone', name: 'Zitronen', amount: 1, unit: 'Stk', category: 'Obst' },
      { key: 'meersalz', name: 'Meersalz (Flocken)', amount: 1, unit: 'Prise', category: 'Gewürze' },
    ],
    steps: ['Muscheln trocken tupfen — wichtig für Kruste!', 'Plancha auf 250°C, etwas Öl.', 'Muscheln 1,5 Min. pro Seite — innen glasig.', 'Butter mit Salbei aufschäumen bis braun.', 'Mit brauner Butter, Meersalz, Zitrone.'],
    tip: 'Trocken tupfen + heiße Plancha = perfekte goldene Kruste.' },

  { id: 'padron', course: 'vorspeise', title: 'Padrón-Paprika', origin: 'Spanien · Galizien', emoji: '🫑', temp: 280, tempLevel: 'max', baseServings: 4, prepTime: '2 Min', cookTime: '4 Min',
    ingredients: [
      { key: 'padron', name: 'Padrón-Paprika', amount: 300, unit: 'g', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'meersalz', name: 'Flor de Sal', amount: 1, unit: 'Prise', category: 'Gewürze' },
    ],
    steps: ['Paprika waschen, trocknen, ganz lassen.', 'Plancha auf 280°C, Öl drauf.', '3-4 Min. unter ständigem Wenden — bis Blasen.', 'Sofort mit grobem Meersalz.'],
    tip: 'Russisches Roulette: Etwa 1 von 10 ist scharf!' },

  { id: 'chorizo-vino', course: 'vorspeise', title: 'Chorizo al Vino', origin: 'Spanien · Rioja', emoji: '🍷', temp: 230, tempLevel: 'high', baseServings: 4, prepTime: '5 Min', cookTime: '10 Min',
    ingredients: [
      { key: 'chorizo', name: 'Chorizo (spanisch, würzig)', amount: 300, unit: 'g', category: 'Fleisch' },
      { key: 'rotwein', name: 'Rotwein (trocken)', amount: 200, unit: 'ml', category: 'Sonstiges' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'lorbeer', name: 'Lorbeerblatt', amount: 1, unit: 'Stk', category: 'Gewürze' },
      { key: 'baguette', name: 'Baguette', amount: 1, unit: 'Stk', category: 'Backwaren' },
    ],
    steps: ['Chorizo in 1cm Scheiben.', 'Plancha 230°C, anbraten bis rotes Öl austritt.', 'Knoblauch dazu, kurz mit.', 'Mit Rotwein ablöschen, Lorbeer.', '5 Min. einkochen bis sirupartig.', 'Mit Baguette — Sauce ist Gold!'],
    tip: 'Spanische Chorizo (luftgetrocknet), nicht zum Braten.' },

  { id: 'halloumi', course: 'vorspeise', title: 'Halloumi-Spieße Honig-Thymian', origin: 'Zypern · Mediterran', emoji: '🧀', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '15 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'halloumi', name: 'Halloumi', amount: 400, unit: 'g', category: 'Kühl' },
      { key: 'cherrytomaten', name: 'Cherrytomaten', amount: 250, unit: 'g', category: 'Gemüse' },
      { key: 'zucchini', name: 'Zucchini', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'honig', name: 'Honig', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'thymian', name: 'Thymian', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'spiesse', name: 'Holzspieße', amount: 8, unit: 'Stk', category: 'Sonstiges' },
    ],
    steps: ['Spieße 30 Min. einweichen.', 'Halloumi in 2cm Würfel, Zucchini in Scheiben.', 'Abwechselnd aufspießen.', 'Honig + Thymian + Öl mischen.', 'Plancha 200°C, 2 Min. pro Seite.', 'Letzte 30 Sek. mit Honig-Mix bestreichen.'],
    tip: 'Halloumi quietscht beim Reinbeißen — das ist normal!' },

  { id: 'champignon-tapas', course: 'vorspeise', title: 'Champignons al Ajillo', origin: 'Spanien · Tapas', emoji: '🍄', temp: 230, tempLevel: 'high', baseServings: 4, prepTime: '10 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'champignon', name: 'Champignons (klein)', amount: 500, unit: 'g', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 6, unit: 'Stk', category: 'Gemüse' },
      { key: 'petersilie', name: 'Petersilie', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'sherry', name: 'Sherry (oder Weißwein)', amount: 50, unit: 'ml', category: 'Sonstiges' },
      { key: 'chili-flocken', name: 'Chiliflocken', amount: 1, unit: 'TL', category: 'Gewürze' },
    ],
    steps: ['Champignons halbieren. Knoblauch hacken.', 'Plancha 230°C, Öl, Champignons Schnittfläche unten.', '3-4 Min. nicht bewegen — Kruste!', 'Wenden, Knoblauch + Chili dazu.', 'Mit Sherry ablöschen, Petersilie drüber.'],
    tip: 'Pilze nicht waschen — nur abpinseln!' },

  { id: 'calamari', course: 'vorspeise', title: 'Calamari Plancha', origin: 'Mittelmeer', emoji: '🦑', temp: 280, tempLevel: 'max', baseServings: 4, prepTime: '15 Min', cookTime: '3 Min',
    ingredients: [
      { key: 'calamari', name: 'Tintenfischtuben (geputzt)', amount: 600, unit: 'g', category: 'Fleisch' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'zitrone', name: 'Zitronen', amount: 2, unit: 'Stk', category: 'Obst' },
      { key: 'petersilie', name: 'Petersilie', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'paprika-edelsuess', name: 'Paprika edelsüß', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'chili-flocken', name: 'Chiliflocken', amount: 1, unit: 'TL', category: 'Gewürze' },
    ],
    steps: ['Tuben in 1cm Ringe, trocken tupfen.', 'Mit Öl, Paprika, Chili, Salz marinieren.', 'Plancha auf 280°C — muss zischen!', 'Ringe einlagig auflegen, 1 Min. ungestört.', 'Wenden, Knoblauch dazu, 1 Min.', 'Petersilie + Zitrone, sofort vom Feuer.'],
    tip: 'Calamari: 2 Min. ODER 30 Min. — dazwischen wird gummig!' },

  { id: 'bruschetta', course: 'vorspeise', title: 'Bruschetta Plancha', origin: 'Italien · Toskana', emoji: '🍅', temp: 230, tempLevel: 'high', baseServings: 4, prepTime: '15 Min', cookTime: '4 Min',
    ingredients: [
      { key: 'ciabatta', name: 'Baguette / Ciabatta', amount: 1, unit: 'Stk', category: 'Backwaren' },
      { key: 'tomate', name: 'Reife Tomaten', amount: 5, unit: 'Stk', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 3, unit: 'Stk', category: 'Gemüse' },
      { key: 'basilikum', name: 'Basilikum', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'olivenoel-extra', name: 'Olivenöl extra vergine', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'balsamico-creme', name: 'Balsamico-Creme', amount: 2, unit: 'EL', category: 'Sonstiges' },
    ],
    steps: ['Brot in 1,5cm Scheiben.', 'Tomaten würfeln, mit Basilikum, Salz, 2 EL Öl mischen.', 'Plancha 230°C.', 'Brotscheiben mit Öl, 1,5 Min. pro Seite goldbraun.', 'Warm mit Knoblauchzehe einreiben.', 'Tomatenmix drauf, Balsamico, Meersalz.'],
    tip: 'Tomaten 10 Min. vorher salzen — zieht Aroma raus.' },

  // ─── HAUPTSPEISEN (16) ───
  { id: 'smash-burger', course: 'hauptspeise', title: 'Smash Burger Classic', origin: 'USA · Diner', emoji: '🍔', temp: 290, tempLevel: 'max', baseServings: 4, prepTime: '15 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'rinderhack', name: 'Rinderhack (80/20)', amount: 600, unit: 'g', category: 'Fleisch' },
      { key: 'american-cheese', name: 'American Cheese Slices', amount: 8, unit: 'Stk', category: 'Kühl' },
      { key: 'brioche-buns', name: 'Brioche-Buns', amount: 4, unit: 'Stk', category: 'Backwaren' },
      { key: 'zwiebel-weiss', name: 'Zwiebel', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'eisberg', name: 'Eisbergsalat', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'gewuerzgurken', name: 'Gewürzgurken', amount: 1, unit: 'Glas', category: 'Sonstiges' },
      { key: 'mayo', name: 'Mayonnaise', amount: 100, unit: 'g', category: 'Sonstiges' },
      { key: 'ketchup', name: 'Ketchup', amount: 50, unit: 'g', category: 'Sonstiges' },
      { key: 'senf-gelb', name: 'American Mustard', amount: 1, unit: 'Tube', category: 'Sonstiges' },
      { key: 'butter', name: 'Butter', amount: 30, unit: 'g', category: 'Kühl' },
    ],
    steps: ['Hack zu 8 lockeren Bällchen à 75g — nicht komprimieren!', 'Burger Sauce: Mayo + Ketchup + Senf + Gurke.', 'Plancha 290°C, Buns mit Butter rösten.', 'Bällchen drauf, mit Spachtel smashen, salzen.', '90 Sek. — bis Kruste fest.', 'Wenden, Käse drauf, 30 Sek. schmelzen.', 'Doppeldecker bauen: Bun, Sauce, Salat, 2 Patties, Pickles, Bun.'],
    tip: 'Hack locker formen — kein Festdrücken! Die Kruste macht den Geschmack.' },

  { id: 'oklahoma-sliders', course: 'hauptspeise', title: 'Oklahoma Onion Sliders', origin: 'USA · Oklahoma', emoji: '🧅', temp: 280, tempLevel: 'max', baseServings: 4, prepTime: '10 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'rinderhack', name: 'Rinderhack', amount: 600, unit: 'g', category: 'Fleisch' },
      { key: 'zwiebel-weiss', name: 'Zwiebel (hauchdünn)', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'american-cheese', name: 'Cheddar/American Slices', amount: 8, unit: 'Stk', category: 'Kühl' },
      { key: 'slider-buns', name: 'Slider/Mini-Buns', amount: 8, unit: 'Stk', category: 'Backwaren' },
      { key: 'gewuerzgurken', name: 'Gewürzgurken', amount: 1, unit: 'Glas', category: 'Sonstiges' },
      { key: 'senf-gelb', name: 'American Mustard', amount: 1, unit: 'Tube', category: 'Sonstiges' },
    ],
    steps: ['Zwiebeln hauchdünn (Mandoline!).', 'Hack zu 8 lockeren Bällchen.', 'Plancha 280°C, dicke Schicht Zwiebeln auflegen.', 'Bällchen auf Zwiebeln, platt smashen.', 'Salzen, 2 Min. — Kruste perfekt.', 'Wenden — Zwiebel-Crust haftet am Fleisch.', 'Käse drauf, in Buns mit Pickles & Senf.'],
    tip: 'Die Zwiebel-Crust ist der Unterschied — Geheimwaffe!' },

  { id: 'cevapcici', course: 'hauptspeise', title: 'Ćevapčići', origin: 'Balkan · Türkei', emoji: '🇧🇦', temp: 230, tempLevel: 'high', baseServings: 4, prepTime: '20 Min', marinadeTime: 'Min. 2h', cookTime: '5 Min',
    ingredients: [
      { key: 'rinderhack', name: 'Rinderhack', amount: 600, unit: 'g', category: 'Fleisch' },
      { key: 'lammhack', name: 'Lammhack (optional)', amount: 200, unit: 'g', category: 'Fleisch' },
      { key: 'zwiebel-weiss', name: 'Zwiebel', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'natron', name: 'Natron', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'kreuzkuemmel', name: 'Kreuzkümmel', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'paprika-edelsuess', name: 'Paprika edelsüß', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'ajvar', name: 'Ajvar', amount: 1, unit: 'Glas', category: 'Sonstiges' },
      { key: 'fladenbrot', name: 'Fladenbrot', amount: 2, unit: 'Stk', category: 'Backwaren' },
    ],
    steps: ['Zwiebel fein reiben, Knoblauch pressen.', 'Hack mit Gewürzen + Natron 5 Min. kneten.', 'Mind. 2h kalt ruhen — über Nacht ist Gold.', 'Zu daumendicken Röllchen (8 cm).', 'Plancha 230°C, leicht ölen.', 'Röllchen rundum 4-5 Min.', 'Mit Ajvar, Zwiebeln, Fladenbrot.'],
    tip: 'Natron + lange Ruhe = typisch zarte Konsistenz!' },

  { id: 'bulgogi', course: 'hauptspeise', title: 'Bulgogi', origin: 'Korea', emoji: '🥢', temp: 250, tempLevel: 'high', baseServings: 4, prepTime: '15 Min', marinadeTime: 'Min. 1h', cookTime: '8 Min',
    ingredients: [
      { key: 'rinderhuefte', name: 'Rinderhüfte/Flank (dünn)', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'sojasauce', name: 'Sojasauce', amount: 6, unit: 'EL', category: 'Sonstiges' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 3, unit: 'EL', category: 'Trocken' },
      { key: 'sesamoel', name: 'Sesamöl', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'birne', name: 'Birne (gerieben)', amount: 1, unit: 'Stk', category: 'Obst' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 6, unit: 'Stk', category: 'Gemüse' },
      { key: 'ingwer', name: 'Ingwer (Daumen)', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'mirin', name: 'Mirin oder Sake', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'fruehlingszwiebel', name: 'Frühlingszwiebeln', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'sesam', name: 'Sesam (geröstet)', amount: 2, unit: 'EL', category: 'Gewürze' },
      { key: 'reis', name: 'Reis (Jasmin)', amount: 300, unit: 'g', category: 'Trocken' },
    ],
    steps: ['Fleisch 30 Min. anfrieren, hauchdünn gegen Faser.', 'Marinade mischen, 1h marinieren.', 'Plancha 250°C. In Batches 1-2 Min. anbraten.', 'Sesam + Frühlingszwiebel drüber.', 'Mit Reis oder Salatblättern wrappen.'],
    tip: 'Die geriebene Birne macht das Fleisch unfassbar zart!' },

  { id: 'tagliata', course: 'hauptspeise', title: 'Tagliata di Manzo', origin: 'Italien · Toskana', emoji: '🇮🇹', temp: 290, tempLevel: 'max', baseServings: 4, prepTime: '10 Min', cookTime: '12 Min',
    ingredients: [
      { key: 'entrecote-stueck', name: 'Entrecôte/Roastbeef am Stück', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'rucola', name: 'Rucola', amount: 200, unit: 'g', category: 'Gemüse' },
      { key: 'parmesan', name: 'Parmesan am Stück', amount: 100, unit: 'g', category: 'Kühl' },
      { key: 'cherrytomaten', name: 'Cherrytomaten', amount: 250, unit: 'g', category: 'Gemüse' },
      { key: 'balsamico', name: 'Balsamico (gut)', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'olivenoel-extra', name: 'Olivenöl extra vergine', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'meersalz', name: 'Meersalz (Flocken)', amount: 1, unit: 'Prise', category: 'Gewürze' },
    ],
    steps: ['Fleisch 30 Min. vorher rausnehmen — Zimmertemp.', 'Plancha 290°C. Mit Öl einreiben, salzen.', 'Von allen Seiten scharf anbraten — Kerntemp. 52°C.', 'In Alufolie 10 Min. ruhen lassen.', 'Rucola + Cherrytomaten anrichten.', 'Fleisch dünn gegen die Faser, drauflegen.', 'Olivenöl, Balsamico, Parmesan-Hobel, Meersalz.'],
    tip: 'Fleischthermometer Pflicht — 52°C ist der Sweet Spot.' },

  { id: 'carne-asada', course: 'hauptspeise', title: 'Carne Asada Tacos', origin: 'Mexiko', emoji: '🌮', temp: 270, tempLevel: 'max', baseServings: 4, prepTime: '20 Min', marinadeTime: '2-4h', cookTime: '8 Min',
    ingredients: [
      { key: 'flank-steak', name: 'Flank Steak / Bavette', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'limette', name: 'Limetten', amount: 5, unit: 'Stk', category: 'Obst' },
      { key: 'orange', name: 'Orangen', amount: 2, unit: 'Stk', category: 'Obst' },
      { key: 'koriander', name: 'Koriander', amount: 2, unit: 'Bund', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 6, unit: 'Stk', category: 'Gemüse' },
      { key: 'jalapeno', name: 'Jalapeños', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'kreuzkuemmel', name: 'Kreuzkümmel', amount: 2, unit: 'TL', category: 'Gewürze' },
      { key: 'oregano', name: 'Oregano (getrocknet)', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'mais-tortillas', name: 'Mais-Tortillas (klein)', amount: 16, unit: 'Stk', category: 'Backwaren' },
      { key: 'zwiebel-rot', name: 'Rote Zwiebel', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'salsa-verde', name: 'Salsa Verde', amount: 1, unit: 'Glas', category: 'Sonstiges' },
    ],
    steps: ['Marinade: Limetten-/Orangensaft, Koriander, Knoblauch, Jalapeños, Gewürze.', '2-4h marinieren (nicht länger).', 'Plancha 270°C. Fleisch 3-4 Min. pro Seite.', '5 Min. ruhen, gegen Faser würfeln.', 'Tortillas warmmachen.', 'Zwiebel + Koriander würfeln.', 'Tortillas füllen mit Fleisch, Zwiebel-Mix, Salsa, Limette.'],
    tip: 'Flank Steak immer gegen die Faser schneiden!' },

  { id: 'anticuchos', course: 'hauptspeise', title: 'Anticuchos', origin: 'Peru', emoji: '🇵🇪', temp: 250, tempLevel: 'high', baseServings: 4, prepTime: '15 Min', marinadeTime: 'Min. 2h', cookTime: '6 Min',
    ingredients: [
      { key: 'rinderhuefte', name: 'Rinderhüfte (Würfel)', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'rotweinessig', name: 'Rotweinessig', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'aji-panca', name: 'Aji Panca / Paprikapaste', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 6, unit: 'Stk', category: 'Gemüse' },
      { key: 'kreuzkuemmel', name: 'Kreuzkümmel', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'oregano', name: 'Oregano', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'maiskolben', name: 'Maiskolben (klein)', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'suesskartoffel', name: 'Süßkartoffel', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'spiesse', name: 'Holzspieße', amount: 12, unit: 'Stk', category: 'Sonstiges' },
    ],
    steps: ['Spieße einweichen.', 'Marinade: Essig, Aji Panca, Knoblauch, Gewürze, Öl, Salz.', 'Rinderwürfel 2h marinieren.', 'Mais & Süßkartoffel vorkochen.', 'Plancha 250°C, Spieße 2 Min. pro Seite.', 'Mais & Süßkartoffel mitkaramellisieren.'],
    tip: 'Original mit Rinderherz — wenn du dich traust!' },

  { id: 'entrecote-streifen', course: 'hauptspeise', title: 'Entrecôte-Streifen', origin: 'Argentinien · Chimichurri', emoji: '🇦🇷', temp: 290, tempLevel: 'max', baseServings: 4, prepTime: '15 Min', cookTime: '5 Min',
    ingredients: [
      { key: 'entrecote-streifen', name: 'Entrecôte / Flank Steak', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'petersilie', name: 'Petersilie (glatt)', amount: 2, unit: 'Bund', category: 'Gemüse' },
      { key: 'koriander', name: 'Koriander', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'rotweinessig', name: 'Rotweinessig', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 6, unit: 'EL', category: 'Sonstiges' },
      { key: 'chili-flocken', name: 'Chiliflocken', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'oregano-frisch', name: 'Oregano (frisch)', amount: 1, unit: 'EL', category: 'Gewürze' },
    ],
    steps: ['Chimichurri: Petersilie, Koriander, Knoblauch fein hacken.', 'Mit Essig, Öl, Chili, Oregano mischen. 30 Min. ziehen.', 'Fleisch in 1 cm Streifen.', 'Plancha 290°C, leicht ölen.', 'Streifen 1 Min. pro Seite — medium rare!', 'Mit Chimichurri servieren.'],
    tip: 'Chimichurri schmeckt am nächsten Tag noch besser!' },

  { id: 'surf-turf', course: 'hauptspeise', title: 'Surf & Turf Spieße', origin: 'Steakhouse Classic', emoji: '🦞', temp: 260, tempLevel: 'high', baseServings: 4, prepTime: '20 Min', marinadeTime: '30 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'rinderfilet', name: 'Rinderfilet/Hüfte', amount: 500, unit: 'g', category: 'Fleisch' },
      { key: 'king-prawns', name: 'King Prawns (groß, geschält)', amount: 12, unit: 'Stk', category: 'Fleisch' },
      { key: 'zucchini', name: 'Zucchini', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'paprika-rot', name: 'Rote Paprika', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'rosmarin', name: 'Rosmarin', amount: 2, unit: 'Zweig', category: 'Gemüse' },
      { key: 'butter', name: 'Butter', amount: 50, unit: 'g', category: 'Kühl' },
      { key: 'spiesse', name: 'Holzspieße', amount: 8, unit: 'Stk', category: 'Sonstiges' },
    ],
    steps: ['Spieße einweichen. Fleisch in 3cm Würfel, Gemüse in Stücke.', 'Marinade: Öl, Knoblauch, Rosmarin, Salz, Pfeffer.', '30 Min. marinieren.', 'Aufspießen abwechselnd.', 'Plancha 260°C, rundum 2 Min. pro Seite.', 'Am Ende Butter auf die Garnelen.'],
    tip: 'Fleisch und Garnelen separat aufspießen — unterschiedliche Garzeiten!' },

  { id: 'yakitori', course: 'hauptspeise', title: 'Hähnchen-Yakitori', origin: 'Japan · Izakaya', emoji: '🍢', temp: 240, tempLevel: 'high', baseServings: 4, prepTime: '20 Min', cookTime: '10 Min',
    ingredients: [
      { key: 'haehnchenschenkel', name: 'Hähnchenschenkel ohne Knochen', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'fruehlingszwiebel', name: 'Frühlingszwiebeln (dick)', amount: 2, unit: 'Bund', category: 'Gemüse' },
      { key: 'sojasauce', name: 'Sojasauce', amount: 100, unit: 'ml', category: 'Sonstiges' },
      { key: 'mirin', name: 'Mirin', amount: 50, unit: 'ml', category: 'Sonstiges' },
      { key: 'sake', name: 'Sake', amount: 50, unit: 'ml', category: 'Sonstiges' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 3, unit: 'EL', category: 'Trocken' },
      { key: 'ingwer', name: 'Ingwer (Daumen)', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'sesam', name: 'Sesam', amount: 2, unit: 'EL', category: 'Gewürze' },
      { key: 'spiesse', name: 'Holzspieße', amount: 12, unit: 'Stk', category: 'Sonstiges' },
    ],
    steps: ['Spieße einweichen. Hähnchen in 3cm Würfel, Lauchstücke 3cm.', 'Tare-Sauce einkochen: Soja, Mirin, Sake, Zucker, Ingwer.', 'Abwechselnd aufspießen.', 'Plancha 240°C, 2-3 Min. pro Seite.', 'Mit Sauce bestreichen, 1 Min., wiederholen.', 'Mit Sesam bestreuen.'],
    tip: 'Sauce 2-3 mal auftragen — klassische Lack-Optik.' },

  { id: 'lamm-kebabs', course: 'hauptspeise', title: 'Lamm-Kebabs Adana', origin: 'Türkei · Adana', emoji: '🐑', temp: 240, tempLevel: 'high', baseServings: 4, prepTime: '25 Min', marinadeTime: 'Min. 1h', cookTime: '8 Min',
    ingredients: [
      { key: 'lammhack', name: 'Lammhack', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'zwiebel-weiss', name: 'Zwiebel', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'petersilie', name: 'Petersilie', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'kreuzkuemmel', name: 'Kreuzkümmel', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'paprika-scharf', name: 'Paprika scharf', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'sumach', name: 'Sumach', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'pul-biber', name: 'Pul Biber', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'fladenbrot', name: 'Fladenbrot', amount: 2, unit: 'Stk', category: 'Backwaren' },
      { key: 'joghurt', name: 'Joghurt (griechisch)', amount: 250, unit: 'g', category: 'Kühl' },
      { key: 'tomate', name: 'Tomaten', amount: 3, unit: 'Stk', category: 'Gemüse' },
    ],
    steps: ['Zwiebel fein reiben, ausdrücken (Saft weg).', 'Mit Lammhack + Gewürzen 5 Min. kneten.', '1h kalt ruhen.', 'In ovale Kebab-Form (12 cm).', 'Plancha 240°C, leicht ölen.', 'Rundum 4-5 Min. — Kerntemp. 65°C.', 'Mit Fladenbrot, Joghurt, Tomaten.'],
    tip: 'Zwiebelsaft ausdrücken — sonst zerfällt die Masse.' },

  { id: 'saltimbocca', course: 'hauptspeise', title: 'Saltimbocca alla Romana', origin: 'Italien · Rom', emoji: '🌿', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '15 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'kalbsschnitzel', name: 'Kalbsschnitzel (dünn)', amount: 8, unit: 'Stk', category: 'Fleisch' },
      { key: 'prosciutto', name: 'Prosciutto/Parmaschinken', amount: 8, unit: 'Stk', category: 'Kühl' },
      { key: 'salbei', name: 'Salbeiblätter', amount: 16, unit: 'Stk', category: 'Gemüse' },
      { key: 'butter', name: 'Butter', amount: 80, unit: 'g', category: 'Kühl' },
      { key: 'weisswein', name: 'Weißwein (trocken)', amount: 100, unit: 'ml', category: 'Sonstiges' },
      { key: 'mehl', name: 'Mehl', amount: 2, unit: 'EL', category: 'Trocken' },
      { key: 'zahnstocher', name: 'Zahnstocher', amount: 16, unit: 'Stk', category: 'Sonstiges' },
    ],
    steps: ['Schnitzel dünn klopfen, pfeffern (kein Salz).', '2 Salbeiblätter + 1 Prosciutto, mit Zahnstocher fixieren.', 'Schnitzelseite mehlieren.', 'Plancha 200°C, Butter schmelzen.', 'Schnitzelseite 2 Min., wenden 1 Min. Prosciutto-Seite.', 'Mit Weißwein ablöschen, Sauce drüber.'],
    tip: '"Saltimbocca" = "Spring in den Mund" — wegen der zarten Textur!' },

  { id: 'philly-cheese', course: 'hauptspeise', title: 'Philly Cheese Steak', origin: 'USA · Philadelphia', emoji: '🥖', temp: 270, tempLevel: 'max', baseServings: 4, prepTime: '15 Min', cookTime: '12 Min',
    ingredients: [
      { key: 'rinderhuefte', name: 'Roastbeef/Hüfte (gefroren)', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'zwiebel-weiss', name: 'Zwiebeln', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'paprika-gruen', name: 'Grüne Paprika', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'provolone', name: 'Provolone / Cheddar', amount: 200, unit: 'g', category: 'Kühl' },
      { key: 'hoagie', name: 'Hoagie Rolls / Baguette', amount: 4, unit: 'Stk', category: 'Backwaren' },
      { key: 'butter', name: 'Butter', amount: 30, unit: 'g', category: 'Kühl' },
    ],
    steps: ['Fleisch 30 Min. anfrieren, hauchdünn schneiden.', 'Zwiebeln + Paprika in feine Streifen.', 'Plancha 270°C, Zwiebeln + Paprika anbraten. Beiseite.', 'Fleisch auflegen, mit zwei Spachteln durchhacken.', 'Käse drauf schmelzen, Zwiebel/Paprika dazu.', 'In Hoagies füllen.'],
    tip: 'Die Hack-Technik mit zwei Spachteln ist authentisch — "Philly chop"!' },

  { id: 'hot-dogs', course: 'hauptspeise', title: 'Hot Dogs Plancha-Style', origin: 'USA · Street Food', emoji: '🌭', temp: 210, tempLevel: 'med', baseServings: 4, prepTime: '10 Min', cookTime: '12 Min',
    ingredients: [
      { key: 'frankfurter', name: 'Bratwurst/Frankfurter', amount: 8, unit: 'Stk', category: 'Fleisch' },
      { key: 'hotdog-buns', name: 'Hot Dog Buns', amount: 8, unit: 'Stk', category: 'Backwaren' },
      { key: 'zwiebel-weiss', name: 'Zwiebeln', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'butter', name: 'Butter', amount: 30, unit: 'g', category: 'Kühl' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'ketchup', name: 'Ketchup', amount: 50, unit: 'g', category: 'Sonstiges' },
      { key: 'senf-gelb', name: 'Senf', amount: 1, unit: 'Tube', category: 'Sonstiges' },
      { key: 'gewuerzgurken', name: 'Relish', amount: 1, unit: 'Glas', category: 'Sonstiges' },
    ],
    steps: ['Zwiebeln in feine Ringe.', 'Plancha 210°C, Butter + Zwiebeln 8 Min. karamellisieren.', 'Würste längs einschneiden (spiral cut).', 'Würste 5 Min. rundum braten.', 'Buns Innenseite rösten.', 'Befüllen: Wurst, Zwiebeln, Senf, Ketchup, Relish.'],
    tip: 'Längs einschneiden = mehr Bratfläche = mehr Geschmack.' },

  { id: 'lachsfilet', course: 'hauptspeise', title: 'Lachsfilet auf Haut', origin: 'Nordisch · Skandinavien', emoji: '🐟', temp: 220, tempLevel: 'high', baseServings: 4, prepTime: '5 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'lachsfilet', name: 'Lachsfilet mit Haut', amount: 700, unit: 'g', category: 'Fleisch' },
      { key: 'zitrone', name: 'Zitronen', amount: 2, unit: 'Stk', category: 'Obst' },
      { key: 'dill', name: 'Dill (frisch)', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'butter', name: 'Butter', amount: 50, unit: 'g', category: 'Kühl' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'meersalz', name: 'Meersalz', amount: 1, unit: 'Prise', category: 'Gewürze' },
      { key: 'pfeffer-schwarz', name: 'Pfeffer (frisch gemahlen)', amount: 1, unit: 'Prise', category: 'Gewürze' },
    ],
    steps: ['Lachs in 4 Stücke, Haut trocken tupfen.', 'Mit Öl, Salz, Pfeffer würzen.', 'Plancha 220°C, Lachs HAUTSEITE NACH UNTEN.', '5-6 Min. nicht bewegen — Haut wird kross!', 'Wenden, 1-2 Min. Fleischseite (innen glasig).', 'Mit Butter, Dill, Zitrone servieren.'],
    tip: 'Haut nicht bewegen! Wenn sie nicht löst → noch nicht fertig. Sie löst sich, wenn fertig.' },

  { id: 'wings', course: 'hauptspeise', title: 'BBQ Chicken Wings', origin: 'USA · Buffalo', emoji: '🍗', temp: 220, tempLevel: 'high', baseServings: 4, prepTime: '15 Min', marinadeTime: 'Min. 1h', cookTime: '20 Min',
    ingredients: [
      { key: 'chicken-wings', name: 'Chicken Wings', amount: 1200, unit: 'g', category: 'Fleisch' },
      { key: 'bbq-sauce', name: 'BBQ-Sauce', amount: 200, unit: 'g', category: 'Sonstiges' },
      { key: 'honig', name: 'Honig', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'paprika-rauch', name: 'Paprika geräuchert', amount: 2, unit: 'TL', category: 'Gewürze' },
      { key: 'knoblauchpulver', name: 'Knoblauchpulver', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'zwiebelpulver', name: 'Zwiebelpulver', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'cayenne', name: 'Cayennepfeffer', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 3, unit: 'EL', category: 'Sonstiges' },
    ],
    steps: ['Wings trocken tupfen, mit Gewürzen + Öl einreiben.', 'Mind. 1h marinieren.', 'Plancha 220°C, Wings auflegen.', '15 Min. unter mehrfachem Wenden — bis kross.', 'BBQ-Sauce + Honig mischen.', 'Letzte 3 Min. mit Sauce einpinseln, glasieren.', 'Mit Dip servieren.'],
    tip: 'Wings auf Plancha brauchen länger als gedacht — Geduld! Innenseite muss durch.' },

  { id: 'schweinemedaillons', course: 'hauptspeise', title: 'Schweinemedaillons Senfsauce', origin: 'Deutsch · Klassik', emoji: '🐖', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '15 Min', cookTime: '10 Min',
    ingredients: [
      { key: 'schweinefilet', name: 'Schweinefilet', amount: 800, unit: 'g', category: 'Fleisch' },
      { key: 'senf-grob', name: 'Senf grob', amount: 3, unit: 'EL', category: 'Sonstiges' },
      { key: 'senf-dijon', name: 'Senf Dijon', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'sahne', name: 'Sahne', amount: 200, unit: 'ml', category: 'Kühl' },
      { key: 'weisswein', name: 'Weißwein', amount: 100, unit: 'ml', category: 'Sonstiges' },
      { key: 'schalotten', name: 'Schalotten', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'butter', name: 'Butter', amount: 40, unit: 'g', category: 'Kühl' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'thymian', name: 'Thymian', amount: 4, unit: 'Zweig', category: 'Gemüse' },
    ],
    steps: ['Filet in 2,5cm Medaillons, salzen, pfeffern.', 'Plancha 200°C, mit Öl + Butter.', 'Medaillons 3 Min. pro Seite — innen rosa (62°C).', '5 Min. ruhen lassen.', 'In separatem Topf: Schalotten in Butter, mit Wein ablöschen.', 'Sahne + beide Senfsorten dazu, einkochen.', 'Mit Thymian, über Medaillons.'],
    tip: 'Schweinefilet darf rosa sein — 62°C ist perfekt, nicht durchbraten!' },

  { id: 'quesadillas', course: 'hauptspeise', title: 'Käse-Quesadillas', origin: 'Mexiko · Tex-Mex', emoji: '🫓', temp: 230, tempLevel: 'high', baseServings: 4, prepTime: '10 Min', cookTime: '12 Min',
    ingredients: [
      { key: 'tortillas-weizen', name: 'Weizen-Tortillas (groß)', amount: 8, unit: 'Stk', category: 'Backwaren' },
      { key: 'cheddar-gerieben', name: 'Cheddar gerieben', amount: 300, unit: 'g', category: 'Kühl' },
      { key: 'mozzarella', name: 'Mozzarella gerieben', amount: 200, unit: 'g', category: 'Kühl' },
      { key: 'haehnchenbrust', name: 'Hähnchenbrust', amount: 400, unit: 'g', category: 'Fleisch' },
      { key: 'paprika-rot', name: 'Rote Paprika', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'zwiebel-rot', name: 'Rote Zwiebel', amount: 1, unit: 'Stk', category: 'Gemüse' },
      { key: 'koriander', name: 'Koriander', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'taco-gewuerz', name: 'Taco-Gewürz', amount: 2, unit: 'EL', category: 'Gewürze' },
      { key: 'sourcream', name: 'Sour Cream', amount: 200, unit: 'g', category: 'Kühl' },
      { key: 'salsa', name: 'Salsa', amount: 1, unit: 'Glas', category: 'Sonstiges' },
    ],
    steps: ['Hähnchen würfeln, mit Taco-Gewürz marinieren.', 'Plancha 230°C, Hähnchen 5 Min. anbraten. Beiseite.', 'Paprika + Zwiebel würfeln.', 'Tortilla auf Plancha, halbe Seite mit Käse, Hähnchen, Gemüse, Koriander.', 'Klappen, 2 Min. pro Seite — bis Käse schmilzt + kross.', 'In Stücke schneiden, mit Sour Cream + Salsa.'],
    tip: 'Nicht überfüllen — sonst läuft Käse raus und brennt an.' },

  { id: 'plancha-gemuese', course: 'hauptspeise', title: 'Plancha-Gemüse (Beilage)', origin: 'Mittelmeer', emoji: '🥬', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '15 Min', cookTime: '10 Min',
    ingredients: [
      { key: 'spargel-gruen', name: 'Grüner Spargel', amount: 500, unit: 'g', category: 'Gemüse' },
      { key: 'paprika-mini', name: 'Mini-Paprika', amount: 300, unit: 'g', category: 'Gemüse' },
      { key: 'champignon', name: 'Champignons', amount: 300, unit: 'g', category: 'Gemüse' },
      { key: 'zucchini', name: 'Zucchini', amount: 2, unit: 'Stk', category: 'Gemüse' },
      { key: 'knoblauch', name: 'Knoblauchzehen', amount: 4, unit: 'Stk', category: 'Gemüse' },
      { key: 'thymian', name: 'Thymian (frisch)', amount: 1, unit: 'Bund', category: 'Gemüse' },
      { key: 'olivenoel', name: 'Olivenöl', amount: 4, unit: 'EL', category: 'Sonstiges' },
    ],
    steps: ['Spargel-Enden brechen, Zucchini in Scheiben, Paprika halbieren.', 'Knoblauch in Scheiben, Thymian zupfen.', 'Plancha 200°C, Öl drauf.', 'Erst Spargel & Zucchini (10 Min.), dann Champignons & Paprika (6 Min.).', 'Letzte 2 Min.: Knoblauch & Thymian.', 'Flor de Sal, Zitrone drüber.'],
    tip: 'Gemüse nie auf höchster Stufe — außen schwarz, innen roh.' },

  // ─── NACHSPEISEN (8) ───
  { id: 'pancakes', course: 'nachspeise', title: 'Plancha Pancakes', origin: 'USA · Brunch', emoji: '🥞', temp: 170, tempLevel: 'low', baseServings: 4, prepTime: '10 Min', cookTime: '15 Min',
    ingredients: [
      { key: 'mehl', name: 'Mehl', amount: 300, unit: 'g', category: 'Trocken' },
      { key: 'milch', name: 'Milch', amount: 300, unit: 'ml', category: 'Kühl' },
      { key: 'eier', name: 'Eier', amount: 2, unit: 'Stk', category: 'Kühl' },
      { key: 'zucker', name: 'Zucker', amount: 3, unit: 'EL', category: 'Trocken' },
      { key: 'backpulver', name: 'Backpulver', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'natron', name: 'Natron', amount: 1, unit: 'Prise', category: 'Trocken' },
      { key: 'vanille', name: 'Vanille', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'butter', name: 'Butter', amount: 50, unit: 'g', category: 'Kühl' },
      { key: 'ahornsirup', name: 'Ahornsirup', amount: 1, unit: 'Flasche', category: 'Sonstiges' },
      { key: 'beeren', name: 'Beeren (frisch)', amount: 300, unit: 'g', category: 'Obst' },
    ],
    steps: ['Trockene Zutaten mischen.', 'Nasse separat verquirlen.', 'Beides kurz zusammen — Klümpchen sind OK.', '5 Min. ruhen (wichtig für fluffy).', 'Plancha 170°C, Butter drauf.', 'Teig als Kreise (10 cm).', 'Wenn Blasen + Ränder fest: wenden. 1 Min.', 'Mit Ahornsirup und Beeren stapeln.'],
    tip: 'Nicht überrühren — sonst werden sie zäh und flach!' },

  { id: 'ananas', course: 'nachspeise', title: 'Karamellisierte Ananas', origin: 'Karibik', emoji: '🍍', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '5 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'ananas', name: 'Ananas (frisch)', amount: 1, unit: 'Stk', category: 'Obst' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 4, unit: 'EL', category: 'Trocken' },
      { key: 'zimt', name: 'Zimt', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'butter', name: 'Butter', amount: 40, unit: 'g', category: 'Kühl' },
      { key: 'rum-braun', name: 'Rum braun (optional)', amount: 2, unit: 'EL', category: 'Sonstiges' },
      { key: 'vanilleeis', name: 'Vanilleeis', amount: 500, unit: 'ml', category: 'Kühl' },
      { key: 'minze', name: 'Minze (frisch)', amount: 1, unit: 'Bund', category: 'Gemüse' },
    ],
    steps: ['Ananas schälen, in 1,5 cm Ringe.', 'Plancha 200°C, Butter schmelzen.', 'Ananas, Zucker + Zimt drüber.', '2-3 Min. pro Seite — goldbraun.', 'Optional: Rum dazu, vorsichtig flambieren!', 'Mit Vanilleeis und Minze.'],
    tip: 'Reife Ananas — sollte am Strunkende duften.' },

  { id: 'bananen-foster', course: 'nachspeise', title: 'Bananen Foster', origin: 'USA · New Orleans', emoji: '🍌', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '5 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'bananen', name: 'Bananen (fest)', amount: 4, unit: 'Stk', category: 'Obst' },
      { key: 'butter', name: 'Butter', amount: 80, unit: 'g', category: 'Kühl' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 80, unit: 'g', category: 'Trocken' },
      { key: 'zimt', name: 'Zimt', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'rum-braun', name: 'Rum braun', amount: 60, unit: 'ml', category: 'Sonstiges' },
      { key: 'vanilleeis', name: 'Vanilleeis', amount: 500, unit: 'ml', category: 'Kühl' },
      { key: 'walnuesse', name: 'Walnüsse gehackt', amount: 80, unit: 'g', category: 'Trocken' },
    ],
    steps: ['Bananen längs halbieren.', 'Plancha 200°C, Butter + Zucker zu Karamell.', 'Bananen Schnittfläche unten, 2 Min.', 'Wenden, Zimt drüber, 1 Min.', 'Plancha vom Strom, Rum drüber, mit Streichholz flambieren!', 'Mit Vanilleeis & Walnüssen.'],
    tip: 'NIEMALS Rum aus der Flasche — Flammen springen zurück!' },

  { id: 'french-toast', course: 'nachspeise', title: 'French Toast', origin: 'Klassiker', emoji: '🍞', temp: 170, tempLevel: 'low', baseServings: 4, prepTime: '10 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'brioche', name: 'Brioche / Toastbrot (dick)', amount: 8, unit: 'Stk', category: 'Backwaren' },
      { key: 'eier', name: 'Eier', amount: 4, unit: 'Stk', category: 'Kühl' },
      { key: 'milch', name: 'Milch', amount: 200, unit: 'ml', category: 'Kühl' },
      { key: 'vanille', name: 'Vanilleextrakt', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'zucker', name: 'Zucker', amount: 2, unit: 'EL', category: 'Trocken' },
      { key: 'zimt', name: 'Zimt', amount: 1, unit: 'TL', category: 'Gewürze' },
      { key: 'butter', name: 'Butter', amount: 40, unit: 'g', category: 'Kühl' },
      { key: 'puderzucker', name: 'Puderzucker', amount: 2, unit: 'EL', category: 'Trocken' },
      { key: 'ahornsirup', name: 'Ahornsirup', amount: 1, unit: 'Flasche', category: 'Sonstiges' },
      { key: 'beeren', name: 'Beeren', amount: 300, unit: 'g', category: 'Obst' },
    ],
    steps: ['Eier, Milch, Zucker, Vanille, Zimt verquirlen.', 'Brot 30 Sek. pro Seite einweichen.', 'Plancha 170°C, Butter.', 'Brot 2-3 Min. pro Seite goldbraun.', 'Mit Puderzucker, Sirup, Beeren.'],
    tip: 'Älteres Brot wirkt besser — frisches saugt zu viel auf.' },

  { id: 'crepes', course: 'nachspeise', title: 'Crêpes mit Nutella', origin: 'Frankreich · Bretagne', emoji: '🥐', temp: 180, tempLevel: 'low', baseServings: 4, prepTime: '15 Min', cookTime: '15 Min',
    ingredients: [
      { key: 'mehl', name: 'Mehl', amount: 200, unit: 'g', category: 'Trocken' },
      { key: 'milch', name: 'Milch', amount: 500, unit: 'ml', category: 'Kühl' },
      { key: 'eier', name: 'Eier', amount: 3, unit: 'Stk', category: 'Kühl' },
      { key: 'zucker', name: 'Zucker', amount: 2, unit: 'EL', category: 'Trocken' },
      { key: 'butter', name: 'Butter', amount: 30, unit: 'g', category: 'Kühl' },
      { key: 'nutella', name: 'Nutella', amount: 1, unit: 'Glas', category: 'Sonstiges' },
      { key: 'bananen', name: 'Bananen', amount: 2, unit: 'Stk', category: 'Obst' },
      { key: 'erdbeeren', name: 'Erdbeeren', amount: 250, unit: 'g', category: 'Obst' },
      { key: 'puderzucker', name: 'Puderzucker', amount: 2, unit: 'EL', category: 'Trocken' },
    ],
    steps: ['Mehl, Eier, Milch, Zucker, Salz zu glattem Teig.', '30 Min. ruhen.', 'Plancha 180°C, dünn buttern.', 'Kelle Teig, dünn ausstreichen.', '1 Min., wenden, 30 Sek.', 'Mit Nutella, Banane, Erdbeeren, falten.', 'Puderzucker.'],
    tip: 'Erste Crêpe wird meist nichts — gehört dazu!' },

  { id: 'pfirsiche', course: 'nachspeise', title: 'Pfirsiche Mascarpone', origin: 'Italien · Sommer', emoji: '🍑', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '10 Min', cookTime: '6 Min',
    ingredients: [
      { key: 'pfirsiche', name: 'Pfirsiche (reif, fest)', amount: 6, unit: 'Stk', category: 'Obst' },
      { key: 'mascarpone', name: 'Mascarpone', amount: 250, unit: 'g', category: 'Kühl' },
      { key: 'honig', name: 'Honig', amount: 4, unit: 'EL', category: 'Sonstiges' },
      { key: 'vanille', name: 'Vanille', amount: 1, unit: 'TL', category: 'Trocken' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 2, unit: 'EL', category: 'Trocken' },
      { key: 'butter', name: 'Butter', amount: 30, unit: 'g', category: 'Kühl' },
      { key: 'pistazien', name: 'Pistazien gehackt', amount: 50, unit: 'g', category: 'Trocken' },
      { key: 'minze', name: 'Minze', amount: 1, unit: 'Bund', category: 'Gemüse' },
    ],
    steps: ['Pfirsiche halbieren, entkernen.', 'Mascarpone mit Honig + Vanille.', 'Plancha 200°C, Butter.', 'Schnittfläche unten, Zucker drüber.', '4-5 Min. karamellisieren.', 'Mit Mascarpone, Honig, Pistazien, Minze.'],
    tip: 'Geht auch mit Nektarinen oder reifen Birnen.' },

  { id: 'schoko-bananen', course: 'nachspeise', title: 'Schoko-Bananen Boats', origin: 'Camping-Klassiker', emoji: '🍫', temp: 200, tempLevel: 'med', baseServings: 4, prepTime: '5 Min', cookTime: '10 Min',
    ingredients: [
      { key: 'bananen-mitschale', name: 'Bananen (in Schale)', amount: 4, unit: 'Stk', category: 'Obst' },
      { key: 'schokolade', name: 'Vollmilchschokolade', amount: 150, unit: 'g', category: 'Trocken' },
      { key: 'marshmallows', name: 'Marshmallows (Mini)', amount: 100, unit: 'g', category: 'Trocken' },
      { key: 'walnuesse', name: 'Walnüsse gehackt', amount: 50, unit: 'g', category: 'Trocken' },
      { key: 'karamellsauce', name: 'Karamellsauce', amount: 100, unit: 'g', category: 'Sonstiges' },
    ],
    steps: ['Bananen LÄNGS in der Schale aufschlitzen (nicht durchschneiden).', 'Spalt mit Stücken Schokolade + Marshmallows füllen.', 'Plancha 200°C, Bananen in Alufolie wickeln.', '8-10 Min. — bis Schale schwarz wird.', 'Aufmachen — Schokolade läuft!', 'Mit Walnüssen + Karamellsauce.'],
    tip: 'Schale wird schwarz und sieht hässlich aus — drin ist die Magie!' },

  { id: 'apfel-zimt-ringe', course: 'nachspeise', title: 'Apfel-Zimt-Ringe', origin: 'Herbst · Klassik', emoji: '🍎', temp: 180, tempLevel: 'low', baseServings: 4, prepTime: '10 Min', cookTime: '8 Min',
    ingredients: [
      { key: 'aepfel', name: 'Äpfel (fest)', amount: 4, unit: 'Stk', category: 'Obst' },
      { key: 'zimt', name: 'Zimt', amount: 2, unit: 'TL', category: 'Gewürze' },
      { key: 'brauner-zucker', name: 'Brauner Zucker', amount: 4, unit: 'EL', category: 'Trocken' },
      { key: 'butter', name: 'Butter', amount: 50, unit: 'g', category: 'Kühl' },
      { key: 'vanilleeis', name: 'Vanilleeis', amount: 500, unit: 'ml', category: 'Kühl' },
      { key: 'mandeln-blaettchen', name: 'Mandelblättchen', amount: 50, unit: 'g', category: 'Trocken' },
      { key: 'karamellsauce', name: 'Karamellsauce', amount: 100, unit: 'g', category: 'Sonstiges' },
    ],
    steps: ['Äpfel entkernen (Ausstecher), in 1cm Ringe.', 'Zucker + Zimt mischen.', 'Plancha 180°C, Butter schmelzen.', 'Äpfel auflegen, Zucker-Zimt drüber.', '3-4 Min. pro Seite — bis goldbraun.', 'Mandelblättchen kurz mitrösten.', 'Mit Vanilleeis + Karamellsauce.'],
    tip: 'Feste Apfelsorten (Granny Smith, Boskop) — weiche zerfallen!' },
];

const CATEGORY_ORDER = ['Fleisch', 'Kühl', 'Gemüse', 'Obst', 'Backwaren', 'Gewürze', 'Trocken', 'Sonstiges'];
const CATEGORY_ICONS = { Fleisch: '🥩', Kühl: '🧀', Gemüse: '🌿', Obst: '🍋', Backwaren: '🥖', Gewürze: '🌶️', Trocken: '🌾', Sonstiges: '📦' };

// ============================================================
// STORAGE + HELPERS
// ============================================================

const STORAGE_KEY = 'plancha-session-v3';
const defaultSession = { selectedRecipes: {}, shoppingChecked: {}, customItems: [], orders: [] };

async function loadSession() {
  try {
    const result = await window.storage.get(STORAGE_KEY);
    if (result?.value) return { ...defaultSession, ...JSON.parse(result.value) };
  } catch (e) {}
  return defaultSession;
}

async function saveSession(session) {
  try { await window.storage.set(STORAGE_KEY, JSON.stringify(session)); }
  catch (e) { console.error('Save failed:', e); }
}

function formatAmount(amount, unit) {
  const wholeUnits = ['Stk', 'EL', 'TL', 'Glas', 'Tube', 'Bund', 'Prise', 'Flasche', 'Zweig'];
  if (wholeUnits.includes(unit)) return Math.ceil(amount);
  if (amount < 10) return (Math.round(amount * 10) / 10).toString().replace('.', ',');
  return Math.round(amount).toString();
}

function aggregateShoppingList(selectedRecipes, recipes) {
  const items = {};
  for (const [recipeId, servings] of Object.entries(selectedRecipes)) {
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) continue;
    const scale = servings / recipe.baseServings;
    for (const ing of recipe.ingredients) {
      const key = `${ing.key}__${ing.unit}`;
      if (!items[key]) items[key] = { ...ing, amount: 0, sources: [] };
      items[key].amount += ing.amount * scale;
      if (!items[key].sources.includes(recipe.title)) items[key].sources.push(recipe.title);
    }
  }
  const byCategory = {};
  for (const item of Object.values(items)) {
    if (!byCategory[item.category]) byCategory[item.category] = [];
    byCategory[item.category].push(item);
  }
  for (const cat of Object.keys(byCategory)) byCategory[cat].sort((a, b) => a.name.localeCompare(b.name));
  return byCategory;
}

function groupRecipesByCourse(recipes) {
  const grouped = { vorspeise: [], hauptspeise: [], nachspeise: [] };
  for (const r of recipes) if (grouped[r.course]) grouped[r.course].push(r);
  return grouped;
}

function getTempLevel(level) {
  return TEMP_LEVELS.find(t => t.id === level) || TEMP_LEVELS[1];
}

// ============================================================
// MAIN APP
// ============================================================

export default function App() {
  const [tab, setTab] = useState('recipes');
  const [session, setSession] = useState(defaultSession);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { loadSession().then((s) => { setSession(s); setLoaded(true); }); }, []);
  useEffect(() => { if (loaded) saveSession(session); }, [session, loaded]);

  const selectedCount = Object.keys(session.selectedRecipes).length;
  const pendingCount = session.orders.filter((o) => o.status === 'pending').length;
  const cookingCount = session.orders.filter((o) => o.status === 'cooking').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#0F0E0C] text-[#F5E6D3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        body { font-family: 'DM Sans', system-ui, sans-serif; }
        .font-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.02em; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .grain::before { content: ''; position: absolute; inset: 0; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/></svg>"); opacity: 0.04; pointer-events: none; }
        .ember-glow { box-shadow: 0 0 24px rgba(255, 107, 53, 0.25), 0 0 60px rgba(199, 62, 29, 0.15); }
        @keyframes flicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.85; } }
        .flicker { animation: flicker 2s ease-in-out infinite; }
        @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.5); } 50% { box-shadow: 0 0 0 8px rgba(255, 107, 53, 0); } }
        .pulse-glow { animation: pulse-glow 2s ease-out infinite; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { scrollbar-width: none; }
      `}</style>

      <header className="relative grain border-b border-[#2A2724] bg-[#1A1816] z-30">
        <div className="px-5 pt-5 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#C73E1D] flex items-center justify-center ember-glow">
              <Flame className="w-5 h-5 text-white flicker" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold tracking-tight leading-none">FRESSABEND</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#8B8076] mt-0.5">Beeketal BGP-a · 50-300°C</div>
            </div>
          </div>
          {(selectedCount > 0 || session.orders.length > 0) && <ResetButton onReset={() => setSession({ ...defaultSession })} />}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24">
        {tab === 'recipes' && <RecipesTab session={session} setSession={setSession} />}
        {tab === 'shopping' && <ShoppingTab session={session} setSession={setSession} />}
        {tab === 'orders' && <OrdersTab session={session} setSession={setSession} />}
        {tab === 'heat' && <HeatTab session={session} />}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-[#1A1816] border-t border-[#2A2724] grain z-50">
        <div className="grid grid-cols-4 max-w-md mx-auto">
          <TabButton active={tab === 'recipes'} onClick={() => setTab('recipes')} icon={<ChefHat className="w-5 h-5" />} label="Rezepte" badge={selectedCount > 0 ? selectedCount : null} />
          <TabButton active={tab === 'shopping'} onClick={() => setTab('shopping')} icon={<ShoppingCart className="w-5 h-5" />} label="Einkauf" />
          <TabButton active={tab === 'orders'} onClick={() => setTab('orders')} icon={<Utensils className="w-5 h-5" />} label="Service" badge={pendingCount + cookingCount > 0 ? pendingCount + cookingCount : null} badgePulse={cookingCount > 0} />
          <TabButton active={tab === 'heat'} onClick={() => setTab('heat')} icon={<Thermometer className="w-5 h-5" />} label="Hitze" />
        </div>
      </nav>
    </div>
  );
}

function TabButton({ active, onClick, icon, label, badge, badgePulse }) {
  return (
    <button onClick={onClick} className={`relative flex flex-col items-center justify-center py-3 transition-all ${active ? 'text-[#FF6B35]' : 'text-[#8B8076]'}`}>
      <div className="relative">
        {icon}
        {badge != null && (
          <div className={`absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 bg-[#C73E1D] text-white rounded-full text-[10px] font-bold flex items-center justify-center ${badgePulse ? 'pulse-glow' : ''}`}>{badge}</div>
        )}
      </div>
      <span className="text-[10px] uppercase tracking-[0.15em] font-display font-medium mt-1">{label}</span>
      {active && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-[#FF6B35]" />}
    </button>
  );
}

function ResetButton({ onReset }) {
  const [confirm, setConfirm] = useState(false);
  if (confirm) {
    return (
      <div className="flex items-center gap-1.5">
        <button onClick={() => { onReset(); setConfirm(false); }} className="px-3 py-1.5 text-[11px] uppercase font-display font-bold tracking-wider bg-[#C73E1D] text-white rounded">Reset!</button>
        <button onClick={() => setConfirm(false)} className="w-7 h-7 rounded bg-[#2A2724] flex items-center justify-center"><X className="w-3.5 h-3.5" /></button>
      </div>
    );
  }
  return (
    <button onClick={() => setConfirm(true)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase font-display font-medium tracking-wider text-[#8B8076] hover:text-[#F5E6D3] border border-[#2A2724] rounded">
      <RotateCcw className="w-3 h-3" />Neuer Abend
    </button>
  );
}

function SectionHeader({ kicker, title, subtitle }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.25em] font-display font-medium text-[#FF6B35] mb-1.5">{kicker}</div>
      <h2 className="font-display text-3xl font-bold leading-tight">{title}</h2>
      {subtitle && <p className="text-[13px] text-[#8B8076] mt-2 leading-snug">{subtitle}</p>}
    </div>
  );
}

function CourseFilter({ filter, setFilter, counts }) {
  const filters = [
    { id: 'alle', label: 'Alle', icon: '🍽️', count: counts.alle },
    ...Object.values(COURSES).map((c) => ({ id: c.id, label: c.label, icon: c.icon, color: c.color, count: counts[c.id] })),
  ];
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
      {filters.map((f) => {
        const active = filter === f.id;
        return (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12px] font-display font-bold uppercase tracking-[0.12em] transition-all ${active ? 'text-[#0F0E0C]' : 'bg-[#1A1816] border-[#2A2724] text-[#F5E6D3]'}`}
            style={active ? { backgroundColor: f.color || '#FF6B35', borderColor: f.color || '#FF6B35' } : {}}>
            <span>{f.icon}</span>
            <span>{f.label}</span>
            {f.count > 0 && <span className={`font-mono text-[10px] ${active ? 'opacity-70' : 'text-[#8B8076]'}`}>{f.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function CourseDivider({ course, count }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <div className="w-8 h-8 rounded-full bg-[#1A1816] border flex items-center justify-center text-base" style={{ borderColor: course.color }}>{course.icon}</div>
      <div className="flex-1">
        <div className="font-display text-base font-bold uppercase tracking-[0.18em]" style={{ color: course.color }}>{course.label}</div>
        <div className="text-[10px] font-mono text-[#8B8076]">{count} Gerichte</div>
      </div>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, ${course.color}, transparent)` }} />
    </div>
  );
}

function TempBadge({ temp, tempLevel, size = 'sm' }) {
  const level = getTempLevel(tempLevel);
  const sizes = { sm: 'text-[10px] px-1.5 py-0.5', md: 'text-[11px] px-2 py-1' };
  return (
    <span className={`inline-flex items-center gap-1 font-mono font-bold rounded ${sizes[size]}`}
      style={{ color: level.color, backgroundColor: `${level.color}20`, border: `1px solid ${level.color}50` }}>
      <Thermometer className="w-3 h-3" />
      {temp}°C
    </span>
  );
}

// ============================================================
// RECIPES TAB
// ============================================================

function RecipesTab({ session, setSession }) {
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('alle');
  const grouped = useMemo(() => groupRecipesByCourse(RECIPES), []);
  const counts = { alle: RECIPES.length, vorspeise: grouped.vorspeise.length, hauptspeise: grouped.hauptspeise.length, nachspeise: grouped.nachspeise.length };

  function toggleSelect(recipeId) {
    setSession((s) => {
      const next = { ...s.selectedRecipes };
      if (next[recipeId]) delete next[recipeId];
      else { const r = RECIPES.find((x) => x.id === recipeId); next[recipeId] = r.baseServings; }
      return { ...s, selectedRecipes: next };
    });
  }

  function changeServings(recipeId, delta) {
    setSession((s) => {
      const next = { ...s.selectedRecipes };
      const current = next[recipeId] || 4;
      next[recipeId] = Math.max(1, Math.min(20, current + delta));
      return { ...s, selectedRecipes: next };
    });
  }

  const coursesToShow = filter === 'alle' ? ['vorspeise', 'hauptspeise', 'nachspeise'] : [filter];

  return (
    <div className="px-4 pt-5">
      <SectionHeader kicker="Die Karte" title="Wähle dein Menü" subtitle={`${RECIPES.length} Rezepte mit Temperaturangabe für deine BGP-a`} />
      <div className="mt-5"><CourseFilter filter={filter} setFilter={setFilter} counts={counts} /></div>
      {coursesToShow.map((courseId) => {
        const course = COURSES[courseId];
        const recipes = grouped[courseId];
        if (!recipes || recipes.length === 0) return null;
        return (
          <div key={courseId} className="mt-7">
            <CourseDivider course={course} count={recipes.length} />
            <div className="space-y-3">
              {recipes.map((recipe) => {
                const selected = session.selectedRecipes[recipe.id];
                const expanded = expandedId === recipe.id;
                return (
                  <RecipeCard key={recipe.id} recipe={recipe} selected={selected} expanded={expanded}
                    onToggleExpand={() => setExpandedId(expanded ? null : recipe.id)}
                    onToggleSelect={() => toggleSelect(recipe.id)}
                    onChangeServings={(d) => changeServings(recipe.id, d)} />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RecipeCard({ recipe, selected, expanded, onToggleExpand, onToggleSelect, onChangeServings }) {
  const servings = selected || recipe.baseServings;
  return (
    <div className={`relative rounded-lg overflow-hidden border transition-all ${selected ? 'border-[#FF6B35] bg-[#1F1A17]' : 'border-[#2A2724] bg-[#1A1816]'}`}>
      <button onClick={onToggleExpand} className="w-full text-left px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="text-3xl flex-shrink-0 mt-0.5" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }}>{recipe.emoji}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="font-display text-xl font-bold leading-tight">{recipe.title}</div>
              <TempBadge temp={recipe.temp} tempLevel={recipe.tempLevel} />
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#8B8076] mt-1 font-display">{recipe.origin}</div>
            <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-[#8B8076] flex-wrap">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{recipe.prepTime}</span>
              {recipe.marinadeTime && <span className="flex items-center gap-1"><Timer className="w-3 h-3" />{recipe.marinadeTime}</span>}
              <span className="flex items-center gap-1"><Flame className="w-3 h-3" />{recipe.cookTime}</span>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-[#8B8076] flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-[#2A2724]">
          <div className="mt-4">
            <div className="text-[10px] uppercase tracking-[0.2em] font-display font-medium text-[#FF6B35] mb-2">Zutaten · für {recipe.baseServings} Personen</div>
            <div className="space-y-1.5">
              {recipe.ingredients.map((ing, i) => (
                <div key={i} className="flex items-baseline justify-between text-[13px] py-1 border-b border-[#2A2724]/50 last:border-0">
                  <span className="text-[#F5E6D3]">{ing.name}</span>
                  <span className="font-mono text-[#FF8C42] text-[12px] ml-2 flex-shrink-0">{formatAmount(ing.amount, ing.unit)} {ing.unit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="text-[10px] uppercase tracking-[0.2em] font-display font-medium text-[#FF6B35] mb-2">Zubereitung</div>
            <ol className="space-y-2.5">
              {recipe.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-[13px] leading-snug">
                  <span className="font-mono text-[10px] text-[#8B8076] flex-shrink-0 w-5 h-5 rounded-full border border-[#2A2724] flex items-center justify-center mt-0.5">{i + 1}</span>
                  <span className="text-[#F5E6D3]">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {recipe.tip && (
            <div className="mt-5 p-3 bg-[#0F0E0C] border-l-2 border-[#FF6B35] rounded-r">
              <div className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#FF6B35] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] font-display font-bold text-[#FF6B35] mb-0.5">Pro Tip</div>
                  <div className="text-[12px] text-[#F5E6D3] leading-snug italic">{recipe.tip}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="border-t border-[#2A2724] bg-[#0F0E0C]">
        {selected ? (
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF6B35]" />
              <span className="text-[11px] uppercase tracking-[0.2em] font-display font-bold text-[#FF6B35]">Auf der Karte</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={(e) => { e.stopPropagation(); onChangeServings(-1); }} className="w-8 h-8 rounded bg-[#2A2724] flex items-center justify-center active:scale-95"><Minus className="w-3.5 h-3.5" /></button>
              <div className="flex items-center gap-1 px-2 min-w-[60px] justify-center">
                <Users className="w-3.5 h-3.5 text-[#8B8076]" />
                <span className="font-mono text-sm font-bold text-[#F5E6D3]">{servings}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); onChangeServings(1); }} className="w-8 h-8 rounded bg-[#2A2724] flex items-center justify-center active:scale-95"><Plus className="w-3.5 h-3.5" /></button>
              <button onClick={(e) => { e.stopPropagation(); onToggleSelect(); }} className="ml-2 w-8 h-8 rounded bg-[#2A2724] flex items-center justify-center active:scale-95"><X className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ) : (
          <button onClick={onToggleSelect} className="w-full px-4 py-3 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] font-display font-bold text-[#F5E6D3] hover:bg-[#1F1A17] active:bg-[#1F1A17]">
            <Plus className="w-4 h-4" />Heute kochen
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// SHOPPING TAB
// ============================================================

function ShoppingTab({ session, setSession }) {
  const [newItem, setNewItem] = useState('');
  const aggregated = useMemo(() => aggregateShoppingList(session.selectedRecipes, RECIPES), [session.selectedRecipes]);
  const categories = CATEGORY_ORDER.filter((c) => aggregated[c]);
  const totalItems = Object.values(aggregated).reduce((acc, arr) => acc + arr.length, 0) + session.customItems.length;
  const checkedItems = Object.values(session.shoppingChecked).filter(Boolean).length + session.customItems.filter((i) => i.checked).length;

  function toggleCheck(key) {
    setSession((s) => ({ ...s, shoppingChecked: { ...s.shoppingChecked, [key]: !s.shoppingChecked[key] } }));
  }
  function addCustom() {
    const name = newItem.trim();
    if (!name) return;
    setSession((s) => ({ ...s, customItems: [...s.customItems, { id: Date.now().toString(), name, checked: false }] }));
    setNewItem('');
  }
  function toggleCustom(id) {
    setSession((s) => ({ ...s, customItems: s.customItems.map((i) => i.id === id ? { ...i, checked: !i.checked } : i) }));
  }
  function removeCustom(id) {
    setSession((s) => ({ ...s, customItems: s.customItems.filter((i) => i.id !== id) }));
  }

  const hasContent = categories.length > 0 || session.customItems.length > 0;

  return (
    <div className="px-4 pt-5">
      <SectionHeader kicker="Einkauf" title="Liste" subtitle="Zutaten werden automatisch zusammengezählt." />
      {totalItems > 0 && (
        <div className="mt-5 mb-2">
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span className="font-mono text-[#8B8076]">{checkedItems} / {totalItems} im Wagen</span>
            <span className="font-display font-bold text-[#FF6B35] uppercase tracking-[0.15em]">{totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0}%</span>
          </div>
          <div className="h-1.5 bg-[#1A1816] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] transition-all" style={{ width: `${totalItems > 0 ? (checkedItems / totalItems) * 100 : 0}%` }} />
          </div>
        </div>
      )}

      {!hasContent ? (
        <EmptyState icon={<ShoppingCart className="w-10 h-10" />} title="Noch leer" message="Wähle Rezepte — die Zutaten landen hier automatisch." />
      ) : (
        <>
          {categories.map((cat) => (
            <div key={cat} className="mt-6">
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F5E6D3]">{cat}</h3>
                <div className="flex-1 h-px bg-[#2A2724] ml-1" />
                <span className="font-mono text-[10px] text-[#8B8076]">{aggregated[cat].length}</span>
              </div>
              <div className="bg-[#1A1816] rounded-lg border border-[#2A2724] overflow-hidden">
                {aggregated[cat].map((item, i) => {
                  const key = `${item.key}__${item.unit}`;
                  const checked = !!session.shoppingChecked[key];
                  return (
                    <button key={key} onClick={() => toggleCheck(key)} className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all ${i > 0 ? 'border-t border-[#2A2724]' : ''} ${checked ? 'opacity-40' : ''} active:bg-[#1F1A17]`}>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${checked ? 'bg-[#FF6B35] border-[#FF6B35]' : 'border-[#8B8076]'}`}>
                        {checked && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm leading-tight ${checked ? 'line-through text-[#8B8076]' : 'text-[#F5E6D3]'}`}>{item.name}</div>
                        <div className="text-[10px] text-[#8B8076] mt-0.5 font-mono truncate">{item.sources.join(' · ')}</div>
                      </div>
                      <div className="font-mono text-sm text-[#FF8C42] font-medium flex-shrink-0">{formatAmount(item.amount, item.unit)} <span className="text-[10px] text-[#8B8076]">{item.unit}</span></div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {session.customItems.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="text-base">✍️</span>
                <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em]">Eigene Einträge</h3>
                <div className="flex-1 h-px bg-[#2A2724] ml-1" />
              </div>
              <div className="bg-[#1A1816] rounded-lg border border-[#2A2724] overflow-hidden">
                {session.customItems.map((item, i) => (
                  <div key={item.id} className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-[#2A2724]' : ''} ${item.checked ? 'opacity-40' : ''}`}>
                    <button onClick={() => toggleCustom(item.id)} className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${item.checked ? 'bg-[#FF6B35] border-[#FF6B35]' : 'border-[#8B8076]'}`}>
                      {item.checked && <Check className="w-3 h-3 text-white" />}
                    </button>
                    <button onClick={() => toggleCustom(item.id)} className={`flex-1 text-left text-sm ${item.checked ? 'line-through text-[#8B8076]' : 'text-[#F5E6D3]'}`}>{item.name}</button>
                    <button onClick={() => removeCustom(item.id)} className="text-[#8B8076] hover:text-[#C73E1D] p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="mt-6 flex gap-2">
        <input type="text" value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCustom()} placeholder="Eigener Artikel..." className="flex-1 px-4 py-3 bg-[#1A1816] border border-[#2A2724] rounded text-sm text-[#F5E6D3] placeholder:text-[#8B8076] focus:outline-none focus:border-[#FF6B35]" />
        <button onClick={addCustom} disabled={!newItem.trim()} className="px-4 bg-[#FF6B35] text-[#0F0E0C] rounded font-display font-bold uppercase tracking-[0.15em] text-xs disabled:opacity-30 active:scale-95"><Plus className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

// ============================================================
// ORDERS TAB
// ============================================================

function OrdersTab({ session, setSession }) {
  const [showAdd, setShowAdd] = useState(false);
  const [person, setPerson] = useState('');
  const [recipeId, setRecipeId] = useState('');

  const selectedRecipeIds = Object.keys(session.selectedRecipes);
  const availableRecipes = RECIPES.filter((r) => selectedRecipeIds.includes(r.id));
  const availableByCourse = useMemo(() => groupRecipesByCourse(availableRecipes), [availableRecipes]);
  const recentPeople = useMemo(() => {
    const names = [...new Set(session.orders.map((o) => o.person))];
    return names.slice(-5).reverse();
  }, [session.orders]);

  const pending = session.orders.filter((o) => o.status === 'pending');
  const cooking = session.orders.filter((o) => o.status === 'cooking');
  const done = session.orders.filter((o) => o.status === 'done');

  function addOrder() {
    if (!person.trim() || !recipeId) return;
    setSession((s) => ({ ...s, orders: [...s.orders, { id: Date.now().toString(), person: person.trim(), recipeId, status: 'pending', createdAt: Date.now() }] }));
    setPerson(''); setRecipeId(''); setShowAdd(false);
  }
  function cycleStatus(id) {
    setSession((s) => ({ ...s, orders: s.orders.map((o) => {
      if (o.id !== id) return o;
      const next = o.status === 'pending' ? 'cooking' : o.status === 'cooking' ? 'done' : 'pending';
      return { ...o, status: next };
    }) }));
  }
  function removeOrder(id) {
    setSession((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) }));
  }

  if (selectedRecipeIds.length === 0) {
    return (
      <div className="px-4 pt-5">
        <SectionHeader kicker="Service" title="Bestellungen" />
        <EmptyState icon={<Utensils className="w-10 h-10" />} title="Erst die Karte zusammenstellen" message="Wähle Rezepte, dann nimmst du hier Bestellungen entgegen." />
      </div>
    );
  }

  return (
    <div className="px-4 pt-5">
      <SectionHeader kicker="Service" title="Bestellungen" subtitle="Tippe Ticket zum nächsten Status. Bestellt → kocht → fertig." />

      <div className="grid grid-cols-3 gap-2 mt-5">
        <StatBlock label="Offen" count={pending.length} color="#8B8076" />
        <StatBlock label="Plancha" count={cooking.length} color="#FF6B35" pulse={cooking.length > 0} />
        <StatBlock label="Fertig" count={done.length} color="#8FB339" />
      </div>

      {!showAdd ? (
        <button onClick={() => setShowAdd(true)} className="w-full mt-4 py-3 bg-gradient-to-r from-[#FF6B35] to-[#C73E1D] text-white rounded-lg font-display font-bold uppercase tracking-[0.18em] text-sm flex items-center justify-center gap-2 ember-glow active:scale-[0.98]">
          <Plus className="w-4 h-4" />Bestellung aufnehmen
        </button>
      ) : (
        <div className="mt-4 p-4 bg-[#1A1816] border border-[#FF6B35] rounded-lg space-y-3">
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] font-display font-bold text-[#FF6B35] block mb-1.5">Für wen?</label>
            <input type="text" value={person} onChange={(e) => setPerson(e.target.value)} placeholder="Name..." className="w-full px-3 py-2.5 bg-[#0F0E0C] border border-[#2A2724] rounded text-sm focus:outline-none focus:border-[#FF6B35]" autoFocus />
            {recentPeople.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {recentPeople.map((p) => (
                  <button key={p} onClick={() => setPerson(p)} className="px-2.5 py-1 text-xs bg-[#2A2724] hover:bg-[#3A3431] rounded-full text-[#F5E6D3]">{p}</button>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] font-display font-bold text-[#FF6B35] block mb-1.5">Was?</label>
            <div className="space-y-3">
              {['vorspeise', 'hauptspeise', 'nachspeise'].map((courseId) => {
                const items = availableByCourse[courseId];
                if (!items || items.length === 0) return null;
                const course = COURSES[courseId];
                return (
                  <div key={courseId}>
                    <div className="text-[9px] uppercase tracking-[0.18em] font-display font-bold mb-1.5 flex items-center gap-1.5" style={{ color: course.color }}>
                      <span>{course.icon}</span>{course.label}
                    </div>
                    <div className="space-y-1.5">
                      {items.map((r) => (
                        <button key={r.id} onClick={() => setRecipeId(r.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-left transition-all ${recipeId === r.id ? 'bg-[#FF6B35]/20 border border-[#FF6B35]' : 'bg-[#0F0E0C] border border-[#2A2724]'}`}>
                          <span className="text-xl">{r.emoji}</span>
                          <span className="flex-1 font-display font-bold text-sm">{r.title}</span>
                          <TempBadge temp={r.temp} tempLevel={r.tempLevel} />
                          {recipeId === r.id && <Check className="w-4 h-4 text-[#FF6B35] ml-1" />}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={() => { setShowAdd(false); setPerson(''); setRecipeId(''); }} className="flex-1 py-2.5 border border-[#2A2724] rounded text-sm font-display font-bold uppercase tracking-[0.15em] text-[#8B8076]">Abbrechen</button>
            <button onClick={addOrder} disabled={!person.trim() || !recipeId} className="flex-1 py-2.5 bg-[#FF6B35] text-[#0F0E0C] rounded text-sm font-display font-bold uppercase tracking-[0.15em] disabled:opacity-30">Aufnehmen</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-5">
        {cooking.length > 0 && <TicketGroup label="An der Plancha" color="#FF6B35" tickets={cooking} onCycle={cycleStatus} onRemove={removeOrder} recipes={RECIPES} isCooking />}
        {pending.length > 0 && <TicketGroup label="Wartet" color="#8B8076" tickets={pending} onCycle={cycleStatus} onRemove={removeOrder} recipes={RECIPES} />}
        {done.length > 0 && <TicketGroup label="Fertig" color="#8FB339" tickets={done} onCycle={cycleStatus} onRemove={removeOrder} recipes={RECIPES} isDone />}
        {session.orders.length === 0 && !showAdd && <div className="text-center py-8 text-sm text-[#8B8076]">Noch keine Bestellungen.</div>}
      </div>
    </div>
  );
}

function StatBlock({ label, count, color, pulse }) {
  return (
    <div className={`bg-[#1A1816] border rounded-lg p-3 text-center ${pulse ? 'pulse-glow' : ''}`} style={{ borderColor: pulse ? color : '#2A2724' }}>
      <div className="font-display text-3xl font-bold leading-none" style={{ color }}>{count}</div>
      <div className="text-[10px] uppercase tracking-[0.18em] font-display font-medium text-[#8B8076] mt-1.5">{label}</div>
    </div>
  );
}

function TicketGroup({ label, color, tickets, onCycle, onRemove, recipes, isCooking, isDone }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2 px-1">
        <CircleDot className="w-3 h-3" style={{ color }} />
        <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em]" style={{ color }}>{label}</h3>
        <div className="flex-1 h-px bg-[#2A2724] ml-1" />
        <span className="font-mono text-[10px] text-[#8B8076]">{tickets.length}</span>
      </div>
      <div className="space-y-2">
        {tickets.map((t) => {
          const recipe = recipes.find((r) => r.id === t.recipeId);
          const course = recipe ? COURSES[recipe.course] : null;
          return (
            <div key={t.id} className={`relative rounded-lg overflow-hidden border ${isCooking ? 'border-[#FF6B35] bg-[#1F1A17] ember-glow' : 'border-[#2A2724] bg-[#1A1816]'} ${isDone ? 'opacity-50' : ''}`}>
              <button onClick={() => onCycle(t.id)} className="w-full flex items-center gap-3 p-4 text-left active:scale-[0.98] transition-transform">
                <span className="text-3xl flex-shrink-0" style={{ filter: isCooking ? 'drop-shadow(0 0 8px rgba(255,107,53,0.5))' : 'none' }}>{recipe?.emoji || '🍽️'}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-display text-base font-bold leading-tight">{t.person}</div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    {course && (
                      <span className="text-[8px] uppercase tracking-[0.15em] font-display font-bold px-1.5 py-0.5 rounded" style={{ color: course.color, backgroundColor: `${course.color}20` }}>
                        {course.short}
                      </span>
                    )}
                    {recipe && <TempBadge temp={recipe.temp} tempLevel={recipe.tempLevel} />}
                  </div>
                  <div className={`text-[12px] mt-0.5 ${isDone ? 'line-through text-[#8B8076]' : 'text-[#FF8C42]'} truncate font-medium`}>{recipe?.title || '?'}</div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); onRemove(t.id); }} className="w-7 h-7 rounded bg-[#2A2724] flex items-center justify-center text-[#8B8076] hover:text-[#C73E1D]"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// HEAT TAB — Temperature guide for BGP-a
// ============================================================

function HeatTab({ session }) {
  const selectedRecipes = useMemo(() => {
    const ids = Object.keys(session.selectedRecipes);
    return RECIPES.filter(r => ids.includes(r.id)).sort((a, b) => b.temp - a.temp);
  }, [session.selectedRecipes]);

  return (
    <div className="px-4 pt-5">
      <SectionHeader kicker="Beeketal BGP-a" title="Hitze-Guide" subtitle="3000W · Gusseisen · 50-300°C · Thermostat-Regler" />

      {/* Phase Plan */}
      <div className="mt-6">
        <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#FF6B35] mb-3">Reihenfolge für den Abend</h3>
        <div className="space-y-2">
          {PHASES.map((phase, i) => (
            <div key={phase.id} className="bg-[#1A1816] border border-[#2A2724] rounded-lg p-4 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: phase.color }} />
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-base" style={{ backgroundColor: `${phase.color}25`, border: `1px solid ${phase.color}` }}>
                    {phase.icon}
                  </div>
                  <span className="font-mono text-[10px] text-[#8B8076] mt-1">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="font-display text-base font-bold uppercase tracking-[0.12em]" style={{ color: phase.color }}>{phase.label}</h4>
                    <span className="font-mono text-[10px] text-[#8B8076]">{phase.duration}</span>
                  </div>
                  <p className="text-[12px] text-[#F5E6D3] leading-snug mt-1">{phase.instruction}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Temperature Ladder */}
      <div className="mt-7">
        <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#FF6B35] mb-3">Temperatur-Leiter</h3>
        <div className="space-y-3">
          {TEMP_LEVELS.slice().reverse().map((level) => {
            const recipesAtLevel = RECIPES.filter(r => r.tempLevel === level.id);
            const selectedAtLevel = selectedRecipes.filter(r => r.tempLevel === level.id);
            return (
              <div key={level.id} className="bg-[#1A1816] border rounded-lg overflow-hidden" style={{ borderColor: `${level.color}50` }}>
                <div className="p-4" style={{ backgroundColor: `${level.color}15` }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-4 h-4" style={{ color: level.color }} />
                      <h4 className="font-display text-base font-bold uppercase tracking-[0.15em]" style={{ color: level.color }}>{level.label}</h4>
                    </div>
                    <div className="font-mono text-sm font-bold" style={{ color: level.color }}>{level.range}</div>
                  </div>
                  <div className="text-[12px] text-[#F5E6D3] opacity-80">{level.desc}</div>
                </div>
                <div className="p-3">
                  <div className="flex flex-wrap gap-1.5">
                    {recipesAtLevel.map(r => {
                      const isSelected = selectedAtLevel.some(s => s.id === r.id);
                      return (
                        <span key={r.id} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] ${isSelected ? 'bg-[#FF6B35]/20 border border-[#FF6B35] text-[#FF8C42] font-bold' : 'bg-[#0F0E0C] border border-[#2A2724] text-[#8B8076]'}`}>
                          <span>{r.emoji}</span>{r.title}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BGP-a Tips */}
      <div className="mt-7">
        <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#FF6B35] mb-3">BGP-a Tricks</h3>
        <div className="space-y-2">
          {[
            { icon: '⏱️', title: '15 Min vorheizen', desc: 'Gusseisen braucht Zeit. Wassertropfen-Test: zischt sofort = bereit.' },
            { icon: '💧', title: 'Eiswasser-Reset', desc: 'Zwischen Gängen: Kelle Wasser drauf, Spachtel rüber. Senkt Temp um 50°C, reinigt gleichzeitig.' },
            { icon: '🐌', title: 'Thermostat reagiert träge', desc: 'Beim Runterdrehen ~3-5 Min. Wartezeit einrechnen. Vor dem Dessert frühzeitig regeln.' },
            { icon: '🧈', title: 'Hitze puffern', desc: 'Großzügig Öl/Butter verwenden — wirkt als Puffer gegen das Anbrennen.' },
            { icon: '📐', title: 'Mitte vs. Rand', desc: 'Heizspirale ist mittig. Ränder sind 50-80°C kühler — perfekt zum Warmhalten.' },
            { icon: '🔌', title: 'Restwärme nutzen', desc: 'Nach Hauptgang ausschalten — Platte hält 15 Min. genug Hitze für Pancakes/Crêpes.' },
          ].map((t, i) => (
            <div key={i} className="bg-[#1A1816] border border-[#2A2724] rounded-lg p-3 flex items-start gap-3">
              <span className="text-xl flex-shrink-0">{t.icon}</span>
              <div className="flex-1">
                <div className="font-display text-sm font-bold uppercase tracking-[0.1em] text-[#FF8C42]">{t.title}</div>
                <div className="text-[12px] text-[#F5E6D3] leading-snug mt-0.5">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Your Plan (if recipes selected) */}
      {selectedRecipes.length > 0 && (
        <div className="mt-7 mb-2">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#FF6B35] mb-3">Dein Hitze-Plan</h3>
          <div className="bg-[#1A1816] border border-[#FF6B35] rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-[#FF6B35]/20 to-transparent border-b border-[#2A2724]">
              <div className="text-[10px] uppercase tracking-[0.2em] font-display font-bold text-[#FF6B35]">Von heiß nach kalt arbeiten</div>
            </div>
            <div className="divide-y divide-[#2A2724]">
              {selectedRecipes.map((r, i) => {
                const level = getTempLevel(r.tempLevel);
                return (
                  <div key={r.id} className="px-4 py-3 flex items-center gap-3">
                    <span className="font-mono text-[10px] text-[#8B8076] w-5">{i + 1}.</span>
                    <span className="text-xl">{r.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-sm truncate">{r.title}</div>
                      <div className="text-[10px] font-mono text-[#8B8076] uppercase tracking-wider">{COURSES[r.course].short}</div>
                    </div>
                    <TempBadge temp={r.temp} tempLevel={r.tempLevel} size="md" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex items-start gap-2 p-3 bg-[#0F0E0C] border-l-2 border-[#FF6B35] rounded-r">
            <AlertTriangle className="w-4 h-4 text-[#FF6B35] flex-shrink-0 mt-0.5" />
            <div className="text-[12px] text-[#F5E6D3] leading-snug">
              <span className="font-bold text-[#FF6B35]">Tipp:</span> Größte Temperatur-Sprünge nach unten = Eiswasser-Reset einplanen!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// SHARED
// ============================================================

function EmptyState({ icon, title, message }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="inline-flex w-16 h-16 rounded-full bg-[#1A1816] border border-[#2A2724] items-center justify-center text-[#8B8076] mb-4">{icon}</div>
      <div className="font-display text-lg font-bold text-[#F5E6D3] mb-1">{title}</div>
      <div className="text-sm text-[#8B8076] max-w-xs mx-auto leading-snug">{message}</div>
    </div>
  );
}
