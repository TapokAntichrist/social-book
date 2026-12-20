import { configureStore } from '@reduxjs/toolkit'
import feedReducer from '../features/feed/feedSlice.js'
import uiReducer from '../features/ui/uiSlice.js'

const STORAGE_KEY = 'social-book-feed-v1'

export function loadSavedState(storage) {
  try {
    const feed = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (Array.isArray(feed?.posts?.ids) && Array.isArray(feed?.comments?.ids)
      && feed.posts.entities && feed.comments.entities) {
      return { feed }
    }
  } catch {
    // Start with the example posts if storage is unavailable.
  }
  return undefined
}

export function createAppStore({ preloadedState, storage } = {}) {
  const store = configureStore({
    reducer: { feed: feedReducer, ui: uiReducer },
    preloadedState,
  })

  if (storage) {
    let previousFeed = store.getState().feed
    store.subscribe(() => {
      const feed = store.getState().feed
      if (feed === previousFeed) return
      previousFeed = feed
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(feed))
      } catch {
        // The application remains usable if storage is disabled or full.
      }
    })
  }
  return store
}
