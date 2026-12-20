import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createPortal } from 'react-dom'
import { Button } from '../../../shared/Button.jsx'
import { postEdited } from '../feedSlice.js'
import { editorClosed, editDraftChanged, selectEditDraft, selectEditingPostId } from '../../ui/uiSlice.js'

export function EditModal() {
  const dispatch = useDispatch()
  const postId = useSelector(selectEditingPostId)
  const text = useSelector(selectEditDraft)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!postId) return
    const previousFocus = document.activeElement
    dialogRef.current?.focus()
    const onKey = event => {
      if (event.key === 'Escape') dispatch(editorClosed())
      if (event.key === 'Tab') {
        const controls = [...dialogRef.current.querySelectorAll('textarea, button:not([disabled])')]
        if (event.shiftKey && (document.activeElement === controls[0] || document.activeElement === dialogRef.current)) {
          event.preventDefault()
          controls.at(-1).focus()
        } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
          event.preventDefault()
          controls[0].focus()
        }
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      previousFocus?.focus()
    }
  }, [postId, dispatch])

  if (!postId) return null

  return createPortal(
    <div className="modal-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget) dispatch(editorClosed())
    }}>
      <form
        ref={dialogRef}
        className="panel edit-modal"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label="Редактирование поста"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) dispatch(postEdited({ id: postId, text }))
        }}
      >
        <textarea
          className="text-field edit-modal__input"
          aria-label="Текст поста"
          value={text}
          onChange={(event) => dispatch(editDraftChanged(event.target.value))}
        />
        <div className="edit-modal__actions">
          <Button type="submit">Подтвердить</Button>
          <Button variant="danger" onClick={() => dispatch(editorClosed())}>Закрыть</Button>
        </div>
      </form>
    </div>, document.body
  )
}
