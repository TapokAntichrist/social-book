const exampleText = 'Сегодня было замечательное предложение пойти поужинать этим вечером. Главное, чтобы погода была преимущественно теплой.'

export const initialPosts = [
  { id: 'post-1', text: exampleText, createdAt: '2026-01-01T12:01:00.000Z' },
  { id: 'post-2', text: exampleText, createdAt: '2026-01-01T12:00:00.000Z' },
]

export const initialComments = initialPosts.flatMap(({ id }) => [
  { id: id + '-comment-1', postId: id, text: 'Первый комментарий о выше сказанном посте ...', createdAt: '2026-01-01T12:02:00.000Z' },
  { id: id + '-comment-2', postId: id, text: 'Второй комментарий о выше сказанном посте ...', createdAt: '2026-01-01T12:03:00.000Z' },
])
