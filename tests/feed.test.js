import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAppStore, loadSavedState } from '../src/app/store.js'
import {
  makeFeedState, postAdded, postEdited, postDeleted, commentAdded, commentDeleted,
  selectPosts, selectCommentsByPost,
} from '../src/features/feed/feedSlice.js'
import {
  postDraftChanged, commentDraftChanged, commentsToggled,
  editorOpened, editDraftChanged, editorClosed,
} from '../src/features/ui/uiSlice.js'

const emptyStore = options => createAppStore({
  ...options, preloadedState: { feed: makeFeedState([], []) },
})

const addPost = (store, text) => {
  const action = postAdded(text)
  store.dispatch(action)
  return action.payload.id
}

test('creates a valid post, trims text and clears the form', () => {
  const store = emptyStore()
  store.dispatch(postDraftChanged('   A post   '))
  addPost(store, '   A post   ')
  addPost(store, '  ')
  assert.deepEqual(selectPosts(store.getState()).map(post => post.text), ['A post'])
  assert.equal(store.getState().ui.postDraft, '')
})

test('adds and removes comments for the right post', () => {
  const store = emptyStore()
  const a = addPost(store, 'One')
  const b = addPost(store, 'Two')
  store.dispatch(commentDraftChanged({ postId: a, text: 'first' }))
  const comment = commentAdded({ postId: a, text: ' first ' })
  store.dispatch(comment)
  store.dispatch(commentAdded({ postId: b, text: 'second' }))
  store.dispatch(commentAdded({ postId: 'invalid', text: 'bad' }))
  store.dispatch(commentAdded({ postId: a, text: '' }))
  assert.equal(selectCommentsByPost(store.getState(), a).length, 1)
  assert.equal(selectCommentsByPost(store.getState(), b)[0].text, 'second')
  assert.equal(store.getState().ui.commentDrafts[a], undefined)
  store.dispatch(commentDeleted(comment.payload.id))
  assert.equal(selectCommentsByPost(store.getState(), a).length, 0)
})

test('editing a post updates the content and closes the modal', () => {
  const store = emptyStore()
  const id = addPost(store, 'Edit me')
  store.dispatch(editorOpened({ id, text: 'Edit me' }))
  store.dispatch(editDraftChanged('updated'))
  store.dispatch(postEdited({ id, text: '   ' }))
  assert.equal(selectPosts(store.getState())[0].text, 'Edit me')
  assert.equal(store.getState().ui.editingPostId, id)
  store.dispatch(postEdited({ id, text: 'updated' }))
  assert.equal(selectPosts(store.getState())[0].text, 'updated')
  assert.equal(store.getState().ui.editingPostId, null)
})

test('deleting a post cascades to its comments', () => {
  const store = emptyStore()
  const id = addPost(store, 'Remove me')
  store.dispatch(commentAdded({ postId: id, text: 'comment' }))
  store.dispatch(commentsToggled(id))
  store.dispatch(postDeleted(id))
  assert.equal(selectPosts(store.getState()).length, 0)
  assert.equal(selectCommentsByPost(store.getState(), id).length, 0)
  assert.equal(store.getState().ui.expandedPostId, null)
})

test('UI actions open and close comments and cancel edit without mutation', () => {
  const store = createAppStore()
  const post = selectPosts(store.getState())[0]
  store.dispatch(commentsToggled(post.id))
  assert.equal(store.getState().ui.expandedPostId, post.id)
  store.dispatch(commentsToggled(post.id))
  assert.equal(store.getState().ui.expandedPostId, null)
  store.dispatch(editorOpened({ id: post.id, text: post.text }))
  store.dispatch(editDraftChanged('not saved'))
  store.dispatch(editorClosed())
  assert.equal(selectPosts(store.getState())[0].text, post.text)
  assert.equal(store.getState().ui.editingPostId, null)
})

test('can recover browser-persisted state', () => {
  const map = new Map()
  const storage = { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value) }
  const store = emptyStore({ storage })
  addPost(store, 'Saved')
  const restored = createAppStore({ preloadedState: loadSavedState(storage) })
  assert.equal(selectPosts(restored.getState())[0].text, 'Saved')
})
