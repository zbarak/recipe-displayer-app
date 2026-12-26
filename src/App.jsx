import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import CulinaryNotebook from './CulinaryNotebook'
import { fetchRepoJson } from '@/lib/data-client'

function App() {
  const [recipeList, setRecipeList] = useState([])
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [error, setError] = useState(null)

  const [searchParams] = useSearchParams()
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

  // 2. Fetch the specific recipe when URL changes
  useEffect(() => {
    const fetchRecipe = async () => {
      setSelectedRecipe(null)
      if (!activePath) {
        setError(null)
        return
      }

      try {
        const data = await fetchRepoJson(activePath)
        setSelectedRecipe(data)
      } catch (err) {
        setError(err.message)
      }
    }
    fetchRecipe()
  }, [activePath])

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
