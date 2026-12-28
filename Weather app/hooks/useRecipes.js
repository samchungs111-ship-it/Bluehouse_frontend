import { useState, useEffect, useCallback } from 'react'
import {
  searchRecipesByName,
  searchRecipesByIngredient,
  getRandomRecipes,
} from '../services/api'

export function useRecipes() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchMode, setSearchMode] = useState('name')

  const loadRandom = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getRandomRecipes(8)
      setRecipes(data)
    } catch (err) {
      setError(err.message)
      setRecipes([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRandom()
  }, [loadRandom])

  const search = useCallback(
    async (query) => {
      if (!query.trim()) {
        loadRandom()
        return
      }

      setLoading(true)
      setError(null)
      try {
        const data =
          searchMode === 'ingredient'
            ? await searchRecipesByIngredient(query)
            : await searchRecipesByName(query)
        setRecipes(data)
        if (data.length === 0) {
          setError('No recipes found. Try a different search term.')
        }
      } catch (err) {
        setError(err.message)
        setRecipes([])
      } finally {
        setLoading(false)
      }
    },
    [searchMode, loadRandom],
  )

  return {
    recipes,
    loading,
    error,
    searchMode,
    setSearchMode,
    search,
    loadRandom,
  }
}
