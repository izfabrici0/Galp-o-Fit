'use client';

import { motion, useScroll, useTransform, useMotionValueEvent } from 'motion/react';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, Calendar, Users, Sparkles, Shirt, Zap, ShieldCheck } from 'lucide-react';

/* ─── Floating Orb ─── */
function FloatingOrb({ 
  className, 
  delay = 0 
}: { 
  className?: string; 
  delay?: number;
}) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-20 ${className}`}
      animate={{
        y: [0, -30, 0],
        x: [0, 15, 0],
        scale: [1, 1.1, 1],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  );
}

/* ─── Grid Background ─── */
function GridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <FloatingOrb 
        className="w-[600px] h-[600px] bg-electric-blue top-[-200px] left-[-100px]" 
        delay={0} 
      />
      <FloatingOrb 
        className="w-[500px] h-[500px] bg-electric-glow top-[30%] right-[-150px]" 
        delay={2} 
      />
      <FloatingOrb 
        className="w-[400px] h-[400px] bg-electric-dim bottom-[-100px] left-[30%]" 
        delay={4} 
      />
      <div className="absolute inset-0 dot-pattern opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-deep-black/50 to-deep-black" />
    </div>
  );
}

/* ─── NavBar with Glass on Scroll ─── */
function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  
  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 50);
  });

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 transition-all duration-500 ${
        scrolled 
          ? 'bg-deep-black/80 backdrop-blur-xl border-b border-glass-border shadow-[0_4px_30px_rgba(0,0,0,0.3)]' 
          : ''
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-electric-blue/20 border border-electric-blue/30 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-electric-blue" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Galpão Fit
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-ice-muted hover:text-ice-white transition-colors"
          >
            Entrar
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 text-sm bg-electric-blue hover:bg-electric-glow text-white rounded-lg transition-all duration-200 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
          >
            Criar conta
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

/* ─── Hero ─── */
function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden"
    >
      <GridBackground />

      <motion.div
        style={{ y, opacity, scale }}
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass mb-8"
        >
          <div className="w-2 h-2 rounded-full bg-electric-blue animate-pulse-glow" />
          <span className="text-xs text-ice-muted font-medium tracking-wide uppercase">
            Plataforma privada para amigos
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.9] mb-6"
        >
          <span className="text-ice-white">Nunca mais</span>
          <br />
          <span className="text-gradient-blue">descubra</span>
          <br />
          <span className="text-ice-white">tarde demais.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-lg sm:text-xl text-ice-muted max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Veja antecipadamente o que seus amigos pretendem vestir nos dias
          presenciais. Evite combinações parecidas.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/signup"
            className="group relative px-8 py-3.5 bg-electric-blue text-white rounded-xl font-medium text-base transition-all duration-300 hover:bg-electric-glow hover:shadow-[0_0_40px_rgba(59,130,246,0.4)] active:scale-[0.97]"
          >
            <span className="flex items-center gap-2">
              Começar agora
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
          <Link
            href="#features"
            className="px-8 py-3.5 text-ice-muted hover:text-ice-white border border-glass-border hover:border-glass-border-hover rounded-xl font-medium text-base transition-all duration-300"
          >
            Como funciona
          </Link>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-16 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center gap-2 text-ice-muted/40"
          >
            <span className="text-xs">Role para descobrir</span>
            <div className="w-5 h-8 border border-ice-muted/20 rounded-full flex items-start justify-center p-1">
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1.5 h-1.5 bg-ice-muted/40 rounded-full"
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Stats Band ─── */
function StatsBand() {
  const stats = [
    { icon: Users, value: '5', label: 'amigos conectados' },
    { icon: Calendar, value: '2', label: 'dias presenciais / semana' },
    { icon: ShieldCheck, value: '0', label: 'repetições constrangedoras' },
  ];

  return (
    <section className="relative py-16 px-6 border-y border-glass-border/50">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center gap-2"
            >
              <stat.icon className="w-5 h-5 text-electric-blue mb-1" />
              <span className="text-3xl sm:text-4xl font-bold text-ice-white tracking-tighter">
                {stat.value}
              </span>
              <span className="text-sm text-ice-muted">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({
  icon: Icon,
  title,
  description,
  index,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative p-8 rounded-2xl glass hover:border-glass-border-hover transition-all duration-300"
    >
      <div className="absolute inset-0 rounded-2xl bg-electric-blue/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-xl bg-electric-blue/10 border border-electric-blue/20 flex items-center justify-center mb-5 group-hover:bg-electric-blue/15 transition-colors">
          <Icon className="w-6 h-6 text-electric-blue" />
        </div>
        <h3 className="text-xl font-semibold text-ice-white mb-3 tracking-tight">
          {title}
        </h3>
        <p className="text-ice-muted leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

/* ─── Features Section ─── */
function FeaturesSection() {
  const features = [
    {
      icon: Eye,
      title: 'Visualize antes',
      description:
        'Veja as roupas que cada amigo pretende usar antes do dia presencial. Planeje seu visual com antecedência.',
    },
    {
      icon: Calendar,
      title: 'Planeje seu look',
      description:
        'Cadastre suas roupas, escolha o dia e agende seu visual. Quarta-feira fixa, o segundo dia você escolhe.',
    },
    {
      icon: Users,
      title: 'Grupo privado',
      description:
        'Uma plataforma exclusiva para seu grupo de amigos. Sem ruído, sem redes sociais. Direto ao ponto.',
    },
  ];

  return (
    <section id="features" className="relative py-32 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm text-electric-blue font-medium tracking-wide uppercase mb-4 block">
            Como funciona
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tighter text-ice-white">
            Simples. Rápido. Visual.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} {...feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Visual Showcase ─── */
function VisualShowcase() {
  const mockItems = [
    { name: 'Camisa Social Preta', person: 'João', color: '#1a1a2e', category: 'Camisa', day: 'Quarta', icon: Shirt },
    { name: 'Polo Azul Royal', person: 'Maria', color: '#1e3a5f', category: 'Polo', day: 'Quarta', icon: Zap },
    { name: 'Blazer Cinza Chumbo', person: 'Pedro', color: '#2d2d3d', category: 'Blazer', day: 'Sexta', icon: Sparkles },
  ];

  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-electric-blue/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tighter text-ice-white mb-4">
            A roupa é o centro
          </h2>
          <p className="text-ice-muted max-w-xl mx-auto">
            Interface projetada para que a roupa seja o protagonista.
            Cards visuais premium com detalhes em cada pixel.
          </p>
        </motion.div>

        <div className="relative">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            {mockItems.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 40, rotateY: -5 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ 
                  y: -8, 
                  rotateY: 3,
                  transition: { duration: 0.3 } 
                }}
                className="perspective-1000 w-full max-w-[260px]"
              >
                <div className="rounded-2xl glass overflow-hidden shadow-premium group cursor-pointer hover:shadow-elevated transition-shadow duration-300">
                  {/* Clothing visual block */}
                  <div 
                    className="h-52 w-full relative overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${item.color} 0%, ${item.color}dd 50%, ${item.color}88 100%)` }}
                  >
                    {/* Subtle pattern */}
                    <div className="absolute inset-0 opacity-[0.07]" style={{
                      backgroundImage: `repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 2px,
                        rgba(255,255,255,0.1) 2px,
                        rgba(255,255,255,0.1) 4px
                      )`
                    }} />
                    {/* Center icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <item.icon className="w-16 h-16 text-white/10" />
                    </div>
                    {/* Gradient fade */}
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-graphite to-transparent" />
                    {/* Category badge */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/10 text-white/70 backdrop-blur-md border border-white/10">
                        {item.category}
                      </span>
                    </div>
                    {/* Day badge */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 rounded-md text-[10px] font-medium bg-electric-blue/20 text-electric-blue backdrop-blur-md border border-electric-blue/20">
                        {item.day}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-graphite-lighter border border-glass-border-hover flex items-center justify-center">
                        <span className="text-[8px] font-bold text-ice-muted">{item.person[0]}</span>
                      </div>
                      <span className="text-sm text-ice-muted">{item.person}</span>
                    </div>
                    <h3 className="text-base font-semibold text-ice-white">
                      {item.name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Section ─── */
function CTASection() {
  return (
    <section className="relative py-32 px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto text-center"
      >
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tighter text-ice-white mb-6">
          Pronto para coordenar?
        </h2>
        <p className="text-ice-muted mb-10 text-lg">
          Entre com seu grupo e nunca mais apareça combinando com alguém por acidente.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 px-8 py-4 bg-electric-blue text-white rounded-xl font-medium text-lg transition-all duration-300 hover:bg-electric-glow hover:shadow-[0_0_40px_rgba(59,130,246,0.4)] active:scale-[0.97]"
        >
          Criar minha conta
          <ArrowRight className="w-5 h-5" />
        </Link>
      </motion.div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="border-t border-glass-border px-6 py-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-electric-blue" />
          <span className="text-sm font-medium text-ice-white">Galpão Fit</span>
        </div>
        <p className="text-xs text-ice-muted">
          Plataforma privada · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}

/* ─── Page ─── */
export default function LandingPage() {
  return (
    <main className="relative">
      <NavBar />
      <HeroSection />
      <StatsBand />
      <FeaturesSection />
      <VisualShowcase />
      <CTASection />
      <Footer />
    </main>
  );
}
