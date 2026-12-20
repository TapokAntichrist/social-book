import { useDispatch, useSelector } from 'react-redux'
import { Button } from '../../../shared/Button.jsx'
import { postAdded } from '../feedSlice.js'
import { postDraftChanged, selectPostDraft } from '../../ui/uiSlice.js'

export function PostForm() {
  const dispatch = useDispatch()
  const text = useSelector(selectPostDraft)

  const submit = (event) => {
    event.preventDefault()
    if (text.trim()) dispatch(postAdded(text))
  }

  return (
    <form className="panel post-form" onSubmit={submit} aria-label="Создание поста">
      <input
        className="text-field post-form__input"
        placeholder="Новый пост ..."
        aria-label="Новый пост"
        value={text}
        onChange={(event) => dispatch(postDraftChanged(event.target.value))}
      />
      <Button type="submit" className="post-form__button">Добавить</Button>
    </form>
  )
}
