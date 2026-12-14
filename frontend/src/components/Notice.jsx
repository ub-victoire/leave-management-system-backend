function Notice({ message, error = false }) {
  if (!message) return null

  return (
    <p
      role="status"
      className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
        error
          ? 'border-rose-200 bg-rose-50 text-rose-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      {message}
    </p>
  )
}

export default Notice
