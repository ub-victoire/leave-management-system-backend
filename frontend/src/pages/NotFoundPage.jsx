import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-indigo-700 hover:text-indigo-900">
        Back to Home
      </Link>
    </section>
  )
}

export default NotFoundPage
