import { InteractiveSearch } from '@/components/InteractiveSearch';

export default function SearchPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Interactive Search</h1>
      <p className="text-sm text-slate-600">
        Cached across App Router route navigations by the stable browser{' '}
        <code>QueryClient</code>.
      </p>
      <InteractiveSearch />
    </div>
  );
}
