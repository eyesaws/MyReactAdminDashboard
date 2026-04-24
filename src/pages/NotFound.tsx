import { Link } from 'react-router-dom';
import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center p-6 bg-[var(--color-bg)]">
      <div className="text-center max-w-md">
        <div className="text-[120px] sm:text-[160px] font-black leading-none bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-accent)] bg-clip-text text-transparent">
          404
        </div>
        <h1 className="text-2xl font-bold mt-2">Page not found</h1>
        <p className="text-[var(--color-muted)] mt-2">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link to="/"><Button>Go home</Button></Link>
          <Link to="/dashboard"><Button variant="outline">Open dashboard</Button></Link>
        </div>
      </div>
    </div>
  );
}
