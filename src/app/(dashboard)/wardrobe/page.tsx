'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Shirt, X } from 'lucide-react';
import { useClothes } from '@/hooks/useClothes';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { ClothingGrid } from '@/components/clothing/ClothingGrid';
import { ClothingForm } from '@/components/clothing/ClothingForm';
import { CLOTHING_CATEGORIES } from '@/types';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ClothingViewer3D from '@/components/clothing/ClothingViewer3DDynamic';
import type { Clothing } from '@/types';

export default function WardrobePage() {
  const { user } = useAuth();
  const { clothes, allClothes, loading, filter, setFilter, refresh, deleteClothing } = useClothes();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedClothing, setSelectedClothing] = useState<Clothing | null>(null);

  const totalCount = allClothes.length;

  const handleDelete = async (id: string) => {
    try {
      await deleteClothing(id);
      toast.success('Peça excluída com sucesso!');
      if (selectedClothing?.id === id) {
        setSelectedClothing(null);
      }
    } catch {
      toast.error('Erro ao excluir peça.');
    }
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
          <ClothingGrid 
            clothes={clothes} 
            showDelete 
            onDelete={handleDelete} 
            onCardClick={(clothing) => setSelectedClothing(clothing)}
          />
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

          {/* 3D Clothing Detail Dialog */}
          <Dialog open={!!selectedClothing} onOpenChange={(open) => !open && setSelectedClothing(null)}>
            <DialogContent className="glass max-h-[90vh] overflow-y-auto border-glass-border bg-graphite sm:max-w-2xl p-6 relative">
              <button 
                onClick={() => setSelectedClothing(null)} 
                className="absolute right-4 top-4 text-ice-muted hover:text-ice-white transition-colors z-50 p-1 rounded-full bg-graphite-light/80"
              >
                <X className="w-4 h-4" />
              </button>

              {selectedClothing && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  {/* Left Column: 3D Interactive Card View */}
                  <div className="flex flex-col items-center justify-center bg-graphite-light/20 p-4 rounded-2xl border border-glass-border">
                    <ClothingViewer3D 
                      imageUrl={selectedClothing.image_url} 
                      name={selectedClothing.name} 
                      category={selectedClothing.category}
                      className="w-full aspect-[3/4] max-w-[260px] rounded-2xl"
                    />
                    <p className="text-[10px] text-ice-muted/50 mt-2 text-center">
                      Mova o mouse sobre a peça para interagir em 3D
                    </p>
                  </div>

                  {/* Right Column: Metadata details */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div>
                        <h2 className="text-xl font-bold text-ice-white leading-tight">{selectedClothing.name}</h2>
                        {selectedClothing.brand && (
                          <p className="text-sm text-electric-blue font-medium mt-1">{selectedClothing.brand}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="bg-graphite-light/40 border border-glass-border p-3 rounded-xl">
                          <p className="text-[10px] text-ice-muted/60 uppercase font-semibold">Categoria</p>
                          <p className="text-xs font-semibold text-ice-white mt-1">{selectedClothing.category}</p>
                        </div>

                        <div className="bg-graphite-light/40 border border-glass-border p-3 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="text-[10px] text-ice-muted/60 uppercase font-semibold">Cor</p>
                            <p className="text-xs font-semibold text-ice-white mt-1">
                              {selectedClothing.color?.startsWith('#') ? 'Hex' : selectedClothing.color}
                            </p>
                          </div>
                          {selectedClothing.color && (
                            <div 
                              className="w-5 h-5 rounded-full border border-white/10 shadow-sm" 
                              style={{ backgroundColor: selectedClothing.color.startsWith('#') ? selectedClothing.color : '#3B82F6' }}
                            />
                          )}
                        </div>

                        {selectedClothing.style && (
                          <div className="bg-graphite-light/40 border border-glass-border p-3 rounded-xl">
                            <p className="text-[10px] text-ice-muted/60 uppercase font-semibold">Estilo</p>
                            <p className="text-xs font-semibold text-ice-white mt-1">{selectedClothing.style}</p>
                          </div>
                        )}

                        {selectedClothing.season && (
                          <div className="bg-graphite-light/40 border border-glass-border p-3 rounded-xl">
                            <p className="text-[10px] text-ice-muted/60 uppercase font-semibold">Estação</p>
                            <p className="text-xs font-semibold text-ice-white mt-1">{selectedClothing.season}</p>
                          </div>
                        )}

                        {selectedClothing.formality !== undefined && selectedClothing.formality !== null && (
                          <div className="bg-graphite-light/40 border border-glass-border p-3 rounded-xl col-span-2">
                            <div className="flex justify-between text-[10px] text-ice-muted/60 uppercase font-semibold">
                              <span>Formalidade</span>
                              <span className="text-electric-blue font-bold">{selectedClothing.formality}/10</span>
                            </div>
                            <div className="w-full h-2 bg-graphite rounded-full mt-2 overflow-hidden border border-white/5">
                              <div 
                                className="h-full bg-gradient-to-r from-blue-400 to-electric-blue transition-all" 
                                style={{ width: `${selectedClothing.formality * 10}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {selectedClothing.description && (
                        <div className="pt-2">
                          <p className="text-[10px] text-ice-muted/60 uppercase font-semibold">Descrição</p>
                          <p className="text-xs text-ice-muted mt-1 leading-relaxed bg-graphite-light/20 p-3 rounded-xl border border-glass-border max-h-[100px] overflow-y-auto custom-scrollbar">
                            {selectedClothing.description}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-glass-border/50">
                      <Button 
                        onClick={() => setSelectedClothing(null)}
                        className="w-full bg-graphite-light hover:bg-graphite text-ice-white hover:text-white border border-glass-border"
                      >
                        Fechar Detalhes
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
