'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Shirt } from 'lucide-react';
import { useClothes } from '@/hooks/useClothes';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { ClothingGrid } from '@/components/clothing/ClothingGrid';
import { ClothingForm } from '@/components/clothing/ClothingForm';
import { CLOTHING_CATEGORIES } from '@/types';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function WardrobePage() {
  const { user } = useAuth();
  const { clothes, allClothes, loading, filter, setFilter, refresh } = useClothes();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const totalCount = allClothes.length;

  const handleDelete = (id: string) => {
    refresh();
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 relative min-h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h1 className="text-3xl font-bold tracking-tight text-ice-white">
            Meu Guarda-Roupa
          </h1>
          <p className="text-ice-muted">
            Gerencie suas roupas e prepare-se para os dias presenciais.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full glass-light border border-glass-border shadow-sm"
        >
          <Shirt className="w-4 h-4 text-electric-blue" />
          <span className="text-sm font-medium text-ice-white">
            {totalCount} {totalCount === 1 ? 'peça' : 'peças'}
          </span>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <ScrollArea className="w-full whitespace-nowrap pb-4">
          <div className="flex w-max space-x-2">
            <Button
              variant={filter === null ? 'default' : 'secondary'}
              onClick={() => setFilter(null)}
              className={
                filter === null
                  ? 'bg-electric-blue text-white hover:bg-electric-dim'
                  : 'bg-graphite-light text-ice-muted hover:text-ice-white'
              }
            >
              Todas
            </Button>
            {CLOTHING_CATEGORIES.map((cat) => (
              <Button
                key={cat}
                variant={filter === cat ? 'default' : 'secondary'}
                onClick={() => setFilter(cat as typeof filter)}
                className={
                  filter === cat
                    ? 'bg-electric-blue text-white hover:bg-electric-dim'
                    : 'bg-graphite-light text-ice-muted hover:text-ice-white'
                }
              >
                {cat}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </motion.div>

      {/* Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="pb-24"
      >
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-electric-blue border-t-transparent animate-spin" />
          </div>
        ) : (
          <ClothingGrid clothes={clothes} showDelete onDelete={handleDelete} />
        )}
      </motion.div>

      {/* FAB */}
      {user && (
        <>
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFormOpen(true)}
            className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-40 w-14 h-14 bg-electric-blue rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)] flex items-center justify-center text-white hover:bg-electric-dim transition-colors"
          >
            <Plus className="w-6 h-6" />
          </motion.button>

          <ClothingForm
            open={isFormOpen}
            onOpenChange={setIsFormOpen}
            ownerId={user.id}
            onSuccess={(clothing) => {
              refresh();
              toast.success(`"${clothing.name}" adicionada ao guarda-roupa!`);
            }}
          />
        </>
      )}
    </div>
  );
}
