// @/api/recipe.js
import api from '@/api/request'

export const getRecipes = (config = {}) => {
  return api.get('/recipes', config)
}

export const getFavorites = (config = {}) => {
  return api.get('/user/favorites', config)
}

export const addFavorite = (recipeId, config = {}) => {
  const id = Number(recipeId)
  return api.post('/user/favorite', { recipe_id: id }, config)
}

export const removeFavorite = (recipeId, config = {}) => {
  const id = Number(recipeId)
  return api.delete(`/user/favorite/${id}`, config)
}