const recipeListEl = document.getElementById('recipeList');
const recipeDetailsEl = document.getElementById('recipeDetails');
const backBtn = document.getElementById('backBtn');
const recipeTitleEl = document.getElementById('recipeTitle');
const recipeDescriptionEl = document.getElementById('recipeDescription');
const recipeTimeEl = document.getElementById('recipeTime');
const recipeServingsEl = document.getElementById('recipeServings');
const servingsInput = document.getElementById('servingsInput');
const ingredientsListEl = document.getElementById('ingredientsList');
const instructionsListEl = document.getElementById('instructionsList');
const allergenFilter = document.getElementById('allergenFilter');
const dietFilter = document.getElementById('dietFilter');

let recipes = [];
let activeRecipe = null;

function formatQuantity(q) {
  return (typeof q === 'number' && !Number.isInteger(q)) ? q.toFixed(2) : q;
}

async function loadRecipes() {
  try {
    const res = await fetch('/api/recipes?detail=1');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    recipes = await res.json();
    renderRecipeList();
  } catch (err) {
    recipeListEl.innerHTML = '<p class="error">Could not load recipes. Please start the backend server and refresh.</p>';
    console.error(err);
  }
}

function getAvoidedAllergen() {
  return allergenFilter.value;
}

function getDietPreference() {
  return dietFilter.value;
}

function matchesDiet(recipe, diet) {
  if (!diet || diet === 'all') return true;

  const tags = (recipe.tags || []).map(t => t.toLowerCase());
  if (diet === 'vegan') return tags.includes('vegan');
  if (diet === 'vegetarian') return tags.includes('vegetarian') || tags.includes('vegan');
  if (diet === 'gluten-free') return tags.includes('gluten-free');
  if (diet === 'dairy-free') return tags.includes('dairy-free') || !recipe.ingredients.some(i => i.allergen === 'dairy');
  if (diet === 'nut-free') return tags.includes('nut-free') || !recipe.ingredients.some(i => i.allergen === 'nuts');
  return true;
}

function renderRecipeList() {
  const avoided = getAvoidedAllergen();
  const diet = getDietPreference();
  recipeListEl.innerHTML = recipes.map(recipe => {
    const allergyWarning = recipe.ingredients.some(i => i.allergen !== 'none' && (avoided === 'none' || i.allergen === avoided))
      ? '<span class="tag">Contains potential allergen</span>'
      : '';

    const hasAllergen = avoided === 'none' ? false : recipe.ingredients.some(i => i.allergen === avoided);
    const matchesAllergen = avoided === 'none' || !hasAllergen;
    const matchesDietary = matchesDiet(recipe, diet);
    if (!matchesAllergen || !matchesDietary) return '';

    const tags = (recipe.tags || []).map(tag => `<span class="tag">${tag}</span>`).join(' ');
    return `
      <article class="card">
        <h3>${recipe.name}</h3>
        <p>${recipe.description}</p>
        <div class="meta"><small>Prep ${recipe.prepTime} min · Cook ${recipe.cookTime} min</small></div>
        <div>${tags}</div>
        ${allergyWarning}
        <button class="btn primary" onclick="openRecipe('${recipe.id}')">View Recipe</button>
      </article>
    `;
  }).join('');
}

function openRecipe(recipeId) {
  activeRecipe = recipes.find(r => r.id === recipeId);
  if (!activeRecipe) return;

  recipeTitleEl.textContent = activeRecipe.name;
  recipeDescriptionEl.textContent = activeRecipe.description;
  recipeTimeEl.textContent = activeRecipe.prepTime + activeRecipe.cookTime;
  recipeServingsEl.textContent = activeRecipe.servings;
  servingsInput.value = activeRecipe.servings;

  renderIngredients();
  renderInstructions();

  recipeListEl.classList.add('hidden');
  recipeDetailsEl.classList.remove('hidden');
}

function renderIngredients() {
  if (!activeRecipe) return;
  const targetServings = Number(servingsInput.value) || activeRecipe.servings;
  const scale = targetServings / activeRecipe.servings;

  ingredientsListEl.innerHTML = activeRecipe.ingredients.map((ing, index) => {
    const scaledQty = typeof ing.quantity === 'number' ? formatQuantity(ing.quantity * scale) : ing.quantity;
    const allergen = ing.allergen !== 'none' ? `Allergen: ${ing.allergen}` : 'No common allergens';
    const alt = ing.alternatives ? `<span class="alternative">Alternatives: ${ing.alternatives.join(', ')}</span>` : '';

    return `
      <li>
        <div class="input-item">
          <input type="checkbox" id="ing_${index}" />
          <label for="ing_${index}">${scaledQty} ${ing.unit} ${ing.name}</label>
        </div>
        <span title="${allergen}">${ing.allergen !== 'none' ? '(⚠️)' : '(✓)'}</span>
      </li>
      ${alt ? `<li class="alt-row">${alt}</li>` : ''}
    `;
  }).join('');
}

function renderInstructions() {
  if (!activeRecipe) return;
  instructionsListEl.innerHTML = activeRecipe.instructions.map(step => {
    const text = String(step).replace(/^\s*\d+\.\s*/, '');
    return `<li>${text}</li>`;
  }).join('');
}

servingsInput.addEventListener('input', () => {
  renderIngredients();
});

backBtn.addEventListener('click', () => {
  recipeDetailsEl.classList.add('hidden');
  recipeListEl.classList.remove('hidden');
  activeRecipe = null;
});

allergenFilter.addEventListener('change', () => {
  renderRecipeList();
});

dietFilter.addEventListener('change', () => {
  renderRecipeList();
});

window.openRecipe = openRecipe;

loadRecipes();
