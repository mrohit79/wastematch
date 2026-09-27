import { Link } from 'react-router-dom'
import Button from '../components/Button'

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-5 py-24 text-center">
      <h1 className="text-3xl font-bold mb-2">Page not found</h1>
      <p className="text-charcoal/55 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/"><Button>Back to Home</Button></Link>
    </div>
  )
}
