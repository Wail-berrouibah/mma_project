export function notFound(req, res) {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'That record already exists.' })
  }

  if (error.code === 'ER_ROW_IS_REFERENCED' || error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'That record is still in use and cannot be deleted.' })
  }

  const status = error.status || 500

  if (status >= 500) {
    console.error(error)
  }

  const body = {
    message: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
  }

  if (error.details) {
    body.details = error.details
  }

  res.status(status).json(body)
}
