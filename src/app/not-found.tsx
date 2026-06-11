import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-deep-black">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-graphite border border-glass-border mb-6">
          <Sparkles className="w-8 h-8 text-electric-blue" />
        </div>
        <h1 className="text-6xl font-bold text-ice-white mb-2">404</h1>
        <p className="text-ice-muted mb-8">Página não encontrada</p>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 bg-electric-blue hover:bg-electric-glow text-white rounded-xl font-medium transition-all duration-200 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
