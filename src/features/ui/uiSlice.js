import { createSlice } from '@reduxjs/toolkit'
import { commentAdded, postAdded, postDeleted, postEdited } from '../feed/feedSlice.js'

const initialState = {
  postDraft: '',
  commentDrafts: {},
  expandedPostId: 'post-2',
  editingPostId: null,
  editDraft: '',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    postDraftChanged(state, { payload }) {
      state.postDraft = payload
    },
    commentDraftChanged(state, { payload: { postId, text } }) {
      state.commentDrafts[postId] = text
    },
    commentsToggled(state, { payload: postId }) {
      state.expandedPostId = state.expandedPostId === postId ? null : postId
    },
    editorOpened(state, { payload: { id, text } }) {
      state.editingPostId = id
      state.editDraft = text
    },
    editDraftChanged(state, { payload }) {
      state.editDraft = payload
    },
    editorClosed(state) {
      state.editingPostId = null
      state.editDraft = ''
    },
  },
  extraReducers: builder => builder
    .addCase(postAdded, (state, { payload }) => {
      if (payload.text) state.postDraft = ''
    })
    .addCase(commentAdded, (state, { payload }) => {
      if (payload.text) delete state.commentDrafts[payload.postId]
    })
    .addCase(postEdited, (state, { payload }) => {
      if (payload.text.trim() && state.editingPostId === payload.id) {
        state.editingPostId = null
        state.editDraft = ''
      }
    })
    .addCase(postDeleted, (state, { payload }) => {
      delete state.commentDrafts[payload]
      if (state.expandedPostId === payload) state.expandedPostId = null
      if (state.editingPostId === payload) {
        state.editingPostId = null
        state.editDraft = ''
      }
    }),
})

export const {
  postDraftChanged, commentDraftChanged, commentsToggled,
  editorOpened, editDraftChanged, editorClosed,
} = uiSlice.actions
export const selectPostDraft = state => state.ui.postDraft
export const selectCommentDraft = (state, postId) => state.ui.commentDrafts[postId] ?? ''
export const selectExpandedPostId = state => state.ui.expandedPostId
export const selectEditingPostId = state => state.ui.editingPostId
export const selectEditDraft = state => state.ui.editDraft
export default uiSlice.reducer
