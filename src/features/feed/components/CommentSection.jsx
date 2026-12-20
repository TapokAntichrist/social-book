import { useDispatch, useSelector } from 'react-redux'
import { Button } from '../../../shared/Button.jsx'
import { commentAdded, commentDeleted } from '../feedSlice.js'
import { commentDraftChanged, commentsToggled, selectCommentDraft } from '../../ui/uiSlice.js'

export function CommentSection({ postId, comments }) {
  const dispatch = useDispatch()
  const text = useSelector((state) => selectCommentDraft(state, postId))

  const submit = (event) => {
    event.preventDefault()
    if (text.trim()) dispatch(commentAdded({ postId, text }))
  }

  return (
    <section className="comments" aria-label="Комментарии к посту">
      <form className="comment-row" onSubmit={submit} aria-label="Добавление комментария">
        <input
          className="text-field comment-input"
          placeholder="Новый комментарий ..."
          aria-label="Новый комментарий"
          value={text}
          onChange={(event) => dispatch(commentDraftChanged({ postId, text: event.target.value }))}
        />
        <Button type="submit">Добавить</Button>
      </form>

      {comments.length > 0 && (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li className="comment-row" key={comment.id}>
              <p className="comment-text">{comment.text}</p>
              <Button variant="danger" onClick={() => dispatch(commentDeleted(comment.id))} aria-label={`Удалить комментарий: ${comment.text}`}>Удалить</Button>
            </li>
          ))}
        </ul>
      )}

      <Button className="comments__hide" onClick={() => dispatch(commentsToggled(postId))}>Спрятать</Button>
    </section>
  )
}
