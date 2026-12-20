import { createEntityAdapter, createSelector, createSlice, nanoid } from '@reduxjs/toolkit'
import { initialPosts, initialComments } from './initialData.js'

const postsAdapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})
const commentsAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.createdAt.localeCompare(b.createdAt),
})

export const makeFeedState = (posts = initialPosts, comments = initialComments) => ({
  posts: postsAdapter.setAll(postsAdapter.getInitialState(), posts),
  comments: commentsAdapter.setAll(commentsAdapter.getInitialState(), comments),
})

const trim = (value) => typeof value === 'string' ? value.trim() : ''

const feedSlice = createSlice({
  name: 'feed',
  initialState: makeFeedState(),
  reducers: {
    postAdded: {
      prepare(text) {
        return { payload: { id: nanoid(), text: trim(text), createdAt: new Date().toISOString() } }
      },
      reducer(state, { payload }) {
        if (payload.text) postsAdapter.addOne(state.posts, payload)
      },
    },
    postEdited(state, { payload: { id, text } }) {
      if (state.posts.entities[id] && trim(text)) {
        postsAdapter.updateOne(state.posts, { id, changes: { text: trim(text) } })
      }
    },
    postDeleted(state, { payload: id }) {
      if (!state.posts.entities[id]) return
      postsAdapter.removeOne(state.posts, id)
      const relatedIds = state.comments.ids.filter(
        (commentId) => state.comments.entities[commentId].postId === id
      )
      commentsAdapter.removeMany(state.comments, relatedIds)
    },
    commentAdded: {
      prepare({ postId, text }) {
        return { payload: { id: nanoid(), postId, text: trim(text), createdAt: new Date().toISOString() } }
      },
      reducer(state, { payload }) {
        if (payload.text && state.posts.entities[payload.postId]) {
          commentsAdapter.addOne(state.comments, payload)
        }
      },
    },
    commentDeleted(state, { payload: id }) {
      commentsAdapter.removeOne(state.comments, id)
    },
  },
})

export const { postAdded, postEdited, postDeleted, commentAdded, commentDeleted } = feedSlice.actions
export default feedSlice.reducer

export const { selectAll: selectPosts, selectById: selectPostById } =
  postsAdapter.getSelectors((state) => state.feed.posts)
export const { selectAll: selectComments } =
  commentsAdapter.getSelectors((state) => state.feed.comments)

export const selectCommentsByPost = createSelector(
  [selectComments, (_state, postId) => postId],
  (comments, postId) => comments.filter((comment) => comment.postId === postId)
)
