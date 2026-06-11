'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import * as authService from '@/services/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: authError } = await authService.signIn(email, password);
      if (authError) {
        setError(authError.message === 'Invalid login credentials' 
          ? 'Email ou senha incorretos.' 
          : authError.message);
        return;
      }
      router.push('/home');
      router.refresh();
    } catch {
      setError('Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-deep-black relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.2, 0.15] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-[-200px] right-[-200px] w-[600px] h-[600px] bg-electric-blue rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute bottom-[-200px] left-[-200px] w-[500px] h-[500px] bg-electric-dim rounded-full blur-3xl"
        />
        <div className="absolute inset-0 dot-pattern opacity-20" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-electric-blue/20 border border-electric-blue/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-electric-blue" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-ice-white">
            Bem-vindo de volta
          </h1>
          <p className="text-sm text-ice-muted mt-1">
            Entre na sua conta do Galpão Fit
          </p>
        </div>

        {/* Form Card with animated border */}
        <div className="relative group">
          {/* Animated border gradient */}
          <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-electric-blue/30 via-electric-glow/10 to-electric-blue/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-[1px]" />
          
          <div className="relative glass rounded-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-ice-muted text-sm">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ice-muted" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 bg-graphite-light border-glass-border text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue focus:ring-1 focus:ring-electric-blue/50 h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-ice-muted text-sm">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ice-muted" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 pr-10 bg-graphite-light border-glass-border text-ice-white placeholder:text-ice-muted/50 focus:border-electric-blue focus:ring-1 focus:ring-electric-blue/50 h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ice-muted hover:text-ice-white transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-electric-blue hover:bg-electric-glow text-white font-medium rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-[0.98] relative overflow-hidden"
              >
                {loading ? (
                  <>
                    <div className="absolute inset-0 skeleton-shimmer" />
                    <Loader2 className="w-4 h-4 animate-spin relative z-10" />
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Sign up link */}
        <p className="text-center text-sm text-ice-muted mt-6">
          Não tem uma conta?{' '}
          <Link
            href="/signup"
            className="text-electric-blue hover:text-electric-glow transition-colors font-medium"
          >
            Criar conta
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
