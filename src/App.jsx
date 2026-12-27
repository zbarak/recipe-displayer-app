import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import CulinaryNotebook from './CulinaryNotebook'
import { fetchRepoJson } from '@/lib/data-client'

function App() {
  const [recipeList, setRecipeList] = useState([])
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [error, setError] = useState(null)

  const [searchParams, setSearchParams] = useSearchParams()
  const activePath = searchParams.get('recipe')

  // 1. Fetch the list of all recipes on load
  useEffect(() => {
    const fetchTree = async () => {
      try {
        const recipes = await fetchRepoJson('_index.json')
        setRecipeList(recipes)
      } catch (err) {
        setError(err.message)
      }
    }
    fetchTree()
  }, [])

  // 2. Fetch the specific recipe when URL changes (auto-resolving old category folder bookmarks by filename)
  useEffect(() => {
    const fetchRecipe = async () => {
      setSelectedRecipe(null)
      if (!activePath) {
        setError(null)
        return
      }

      let resolvedPath = activePath
      if (recipeList.length > 0 && !recipeList.some((r) => r.id === activePath)) {
        const targetFile = activePath.split('/').pop()
        const movedMatch = recipeList.find((r) => String(r.id || '').split('/').pop() === targetFile)
        if (movedMatch) {
          resolvedPath = movedMatch.id
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev)
              next.set('recipe', movedMatch.id)
              return next
            },
            { replace: true },
          )
        }
      }

      try {
        const data = await fetchRepoJson(resolvedPath)
        setSelectedRecipe(data)
        setError(null)
      } catch (err) {
        setError(err.message)
      }
    }
    fetchRecipe()
  }, [activePath, recipeList, setSearchParams])

  if (error) return <div style={{ color: 'red', padding: '20px' }}>Error: {error}</div>

  return (
    <CulinaryNotebook
      recipeList={recipeList}
      selectedRecipe={selectedRecipe}
      activePath={activePath}
    />
  )
}

export default App
