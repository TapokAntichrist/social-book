import { useSelector } from 'react-redux'
import { selectPosts } from '../features/feed/feedSlice.js'
import { PostForm } from '../features/feed/components/PostForm.jsx'
import { PostCard } from '../features/feed/components/PostCard.jsx'
import { EditModal } from '../features/feed/components/EditModal.jsx'

export function App() {
  const posts = useSelector(selectPosts)

  return (
    <main className="app" aria-label="Social Book">
      <PostForm />
      <section className="feed" aria-label="Посты">
        {posts.map((post) => <PostCard key={post.id} post={post} />)}
        {posts.length === 0 && <p className="empty-feed" role="status">Пока нет постов. Добавьте первый пост.</p>}
      </section>
      <EditModal />
    </main>
  )
}
