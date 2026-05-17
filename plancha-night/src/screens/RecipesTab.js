import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import SectionHeader from '../components/SectionHeader';
import CourseFilter from '../components/CourseFilter';
import CourseDivider from '../components/CourseDivider';
import RecipeCard from '../components/RecipeCard';
import { COURSES } from '../data/courses';
import { RECIPES } from '../data/recipes';
import { groupRecipesByCourse } from '../utils/format';

export default function RecipesTab({ session, setSession }) {
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('alle');
  const grouped = useMemo(() => groupRecipesByCourse(RECIPES), []);
  const counts = {
    alle: RECIPES.length,
    vorspeise: grouped.vorspeise.length,
    hauptspeise: grouped.hauptspeise.length,
    nachspeise: grouped.nachspeise.length,
  };

  function toggleSelect(recipeId) {
    setSession((s) => {
      const next = { ...s.selectedRecipes };
      if (next[recipeId]) {
        delete next[recipeId];
      } else {
        const r = RECIPES.find((x) => x.id === recipeId);
        next[recipeId] = r.baseServings;
      }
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
    <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
      <SectionHeader
        kicker="Die Karte"
        title="Wähle dein Menü"
        subtitle={`${RECIPES.length} Rezepte mit Temperaturangabe für deine BGP-a`}
      />
      <View style={{ marginTop: 20 }}>
        <CourseFilter filter={filter} setFilter={setFilter} counts={counts} />
      </View>
      {coursesToShow.map((courseId) => {
        const course = COURSES[courseId];
        const recipes = grouped[courseId];
        if (!recipes || recipes.length === 0) return null;
        return (
          <View key={courseId} style={{ marginTop: 28 }}>
            <CourseDivider course={course} count={recipes.length} />
            <View style={{ gap: 12 }}>
              {recipes.map((recipe) => {
                const selected = session.selectedRecipes[recipe.id];
                const expanded = expandedId === recipe.id;
                return (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    selected={selected}
                    expanded={expanded}
                    onToggleExpand={() => setExpandedId(expanded ? null : recipe.id)}
                    onToggleSelect={() => toggleSelect(recipe.id)}
                    onChangeServings={(d) => changeServings(recipe.id, d)}
                  />
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}
