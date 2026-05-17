export function formatAmount(amount, unit) {
  const wholeUnits = ['Stk', 'EL', 'TL', 'Glas', 'Tube', 'Bund', 'Prise', 'Flasche', 'Zweig'];
  if (wholeUnits.includes(unit)) return Math.ceil(amount).toString();
  if (amount < 10) return (Math.round(amount * 10) / 10).toString().replace('.', ',');
  return Math.round(amount).toString();
}

export function aggregateShoppingList(selectedRecipes, recipes) {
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
  for (const cat of Object.keys(byCategory)) {
    byCategory[cat].sort((a, b) => a.name.localeCompare(b.name));
  }
  return byCategory;
}

export function groupRecipesByCourse(recipes) {
  const grouped = { vorspeise: [], hauptspeise: [], nachspeise: [] };
  for (const r of recipes) if (grouped[r.course]) grouped[r.course].push(r);
  return grouped;
}
