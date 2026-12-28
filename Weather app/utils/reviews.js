const STORAGE_KEY = 'recipe-finder-reviews'

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function saveAll(reviews) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews))
}

export function getReviews(recipeId) {
  const all = loadAll()
  return all[recipeId] ?? []
}

export function addReview(recipeId, { author, rating, comment }) {
  const all = loadAll()
  const review = {
    id: crypto.randomUUID(),
    author: author.trim() || 'Anonymous',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  }
  all[recipeId] = [review, ...(all[recipeId] ?? [])]
  saveAll(all)
  return review
}

export function getAverageRating(recipeId) {
  const reviews = getReviews(recipeId)
  if (reviews.length === 0) return null
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return Math.round((sum / reviews.length) * 10) / 10
}
