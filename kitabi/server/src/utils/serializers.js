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
    listingId: row.listing_id ?? null,
    price:
      row.price === undefined || row.price === null ? null : Number(row.price),
    condition: row.listing_condition ?? null,
    format: row.listing_format ?? null,
    stock: row.listing_stock === undefined || row.listing_stock === null
      ? 0
      : Number(row.listing_stock),
    listingCount: row.listing_count === undefined ? 0 : Number(row.listing_count),
    seller: row.seller_id
      ? { id: row.seller_id, name: row.seller_name }
      : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toPublicListing(row) {
  return {
    id: row.id,
    bookId: row.book_id,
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
    price: Number(row.price),
    condition: row.condition,
    format: row.format || 'physical',
    stock: Number(row.stock || 0),
    status: row.status,
    exchangeable: Boolean(row.exchangeable),
    views: Number(row.views || 0),
    seller: {
      id: row.user_id,
      name: row.seller_name,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toPublicOrderItem(row) {
  const unitPrice = Number(row.unit_price)
  const quantity = Number(row.quantity)
  return {
    id: row.id,
    listingId: row.listing_id,
    bookId: row.book_id,
    title: row.title,
    author: row.author,
    coverUrl: row.cover_url,
    seller: {
      id: row.seller_id,
      name: row.seller_name,
    },
    quantity,
    unitPrice,
    price: unitPrice,
    total: Number((unitPrice * quantity).toFixed(2)),
  }
}

export function toPublicOrder(row, items = []) {
  const shipping = {
    name: row.shipping_name,
    email: row.shipping_email,
    phone: row.shipping_phone,
    address: row.shipping_address,
    city: row.shipping_city,
    postal: row.shipping_postal,
    country: row.shipping_country,
  }

  return {
    id: row.id,
    reference: row.reference || `KB-${String(row.id).padStart(6, '0')}`,
    status: row.status,
    subtotal: Number(row.subtotal || 0),
    shippingFee: Number(row.shipping_fee || 0),
    total: Number(row.total || 0),
    shipping,
    customer: shipping,
    email: shipping.email,
    name: shipping.name,
    items,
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
