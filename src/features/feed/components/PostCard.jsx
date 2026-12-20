import { useDispatch, useSelector } from 'react-redux'
import { Button } from '../../../shared/Button.jsx'
import { postDeleted, selectCommentsByPost } from '../feedSlice.js'
import { commentsToggled, editorOpened, selectExpandedPostId } from '../../ui/uiSlice.js'
import { CommentSection } from './CommentSection.jsx'

export function PostCard({ post }) {
  const dispatch = useDispatch()
  const expanded = useSelector(selectExpandedPostId) === post.id
  const comments = useSelector((state) => selectCommentsByPost(state, post.id))

  return (
    <article className={`panel post-card${expanded ? ' post-card--expanded' : ''}`}>
      <p className="post-card__text">{post.text}</p>
      <div className="post-card__divider" />

      {expanded ? (
        <CommentSection postId={post.id} comments={comments} />
      ) : (
        <div className="post-card__actions">
          <div className="post-card__comments">
            <Button aria-expanded={false} onClick={() => dispatch(commentsToggled(post.id))}>
              Комментарии
            </Button>
            <span className="post-card__count">Количество комментариев - {comments.length}</span>
          </div>
          <div className="post-card__management">
            <Button onClick={() => dispatch(editorOpened({ id: post.id, text: post.text }))}>Изменить</Button>
            <Button variant="danger" onClick={() => dispatch(postDeleted(post.id))}>Удалить</Button>
          </div>
        </div>
      )}
    </article>
  )
}
