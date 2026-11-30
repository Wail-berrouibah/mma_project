export function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role || 'user',
    emailVerified: Boolean(row.email_verified_at),
    createdAt: row.created_at,
  }
}

export function toPublicCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    bookCount: row.book_count === undefined ? undefined : Number(row.book_count),
    createdAt: row.created_at,
  }
}

export function toPublicBook(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    isbn: row.isbn,
    description: row.description,
    coverUrl: row.cover_url,
    category: row.category_id
      ? {
          id: row.category_id,
          name: row.category_name,
          slug: row.category_slug,
        }
      : null,
    ratingAverage:
      row.rating_average === undefined || row.rating_average === null
        ? null
        : Number(row.rating_average),
    reviewCount: row.review_count === undefined ? 0 : Number(row.review_count),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toPublicReview(row) {
  return {
    id: row.id,
    rating: Number(row.rating),
    comment: row.comment,
    bookId: row.book_id,
    user: {
      id: row.user_id,
      name: row.user_name,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
