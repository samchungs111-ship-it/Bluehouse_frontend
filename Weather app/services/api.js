const BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch recipes. Please try again.')
  }
  return response.json()
}

export async function searchRecipesByName(query) {
  if (!query.trim()) return []
  const data = await fetchJson(`${BASE_URL}/search.php?s=${encodeURIComponent(query.trim())}`)
  return data.meals ?? []
}

export async function searchRecipesByIngredient(ingredient) {
  if (!ingredient.trim()) return []
  const data = await fetchJson(
    `${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient.trim())}`,
  )
  const meals = data.meals ?? []
  if (meals.length === 0) return []

  const details = await Promise.all(
    meals.slice(0, 12).map((meal) => getRecipeById(meal.idMeal)),
  )
  return details.filter(Boolean)
}

export async function getRecipeById(id) {
  const data = await fetchJson(`${BASE_URL}/lookup.php?i=${id}`)
  return data.meals?.[0] ?? null
}

export async function getRandomRecipes(count = 8) {
  const recipes = await Promise.all(
    Array.from({ length: count }, () =>
      fetchJson(`${BASE_URL}/random.php`).then((data) => data.meals?.[0] ?? null),
    ),
  )
  return recipes.filter(Boolean)
}

export function extractIngredients(meal) {
  if (!meal) return []
  const ingredients = []
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`]
    const measure = meal[`strMeasure${i}`]
    if (ingredient?.trim()) {
      ingredients.push({
        name: ingredient.trim(),
        measure: measure?.trim() || '',
      })
    }
  }
  return ingredients
}

export function parseInstructions(instructions) {
  if (!instructions) return []
  return instructions
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter(Boolean)
}
