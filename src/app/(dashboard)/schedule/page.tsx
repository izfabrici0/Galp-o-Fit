'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isWednesday, startOfDay, isBefore } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, Loader2, Shirt, Scissors, Footprints, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useClothes } from '@/hooks/useClothes';
import { addSchedule, getSchedulesGroupedByDate } from '@/services/schedule';
import { ScheduleTimeline } from '@/components/schedule/ScheduleTimeline';
import { OutfitMannequin } from '@/components/outfit/OutfitMannequin';
import { SuggestOutfitButton } from '@/components/outfit/SuggestOutfitButton';
import type { ScheduleWithDetails, Clothing, BodySlot, OutfitBySlots } from '@/types';
import { BODY_SLOTS, BODY_SLOT_LABELS, getCategorySlot, getCategoriesForSlot } from '@/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const slotIcons: Record<BodySlot, React.ComponentType<{ className?: string }>> = {
  corpo: Shirt,
  calça: Scissors,
  pé: Footprints,
};

export default function SchedulePage() {
  const { user } = useAuth();
  const { clothes, loading: loadingClothes } = useClothes();

  const [date, setDate] = useState<Date | undefined>(startOfDay(new Date()));
  const [outfit, setOutfit] = useState<OutfitBySlots>({});
  const [activeSlot, setActiveSlot] = useState<BodySlot | null>(null);
  const [groupedSchedules, setGroupedSchedules] = useState<Record<string, ScheduleWithDetails[]>>({});
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadSchedules() {
      try {
        const data = await getSchedulesGroupedByDate();
        setGroupedSchedules(data);
      } catch (error) {
        console.error('Error loading schedules:', error);
      } finally {
        setLoadingSchedules(false);
      }
    }
    loadSchedules();
  }, []);

  // Filter clothes for the active slot
  const slotCategories = activeSlot ? getCategoriesForSlot(activeSlot) : [];
  const filteredClothes = clothes.filter((c) => slotCategories.includes(c.category));

  const handleSelectClothing = (clothing: Clothing) => {
    if (!activeSlot) return;
    setOutfit((prev) => ({ ...prev, [activeSlot]: clothing }));
    setActiveSlot(null);
  };

  const handleRemoveSlot = (slot: BodySlot) => {
    setOutfit((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  const filledSlots = BODY_SLOTS.filter((s) => outfit[s]);
  const canSubmit = filledSlots.length > 0 && date;

  const othersSchedulesForDate = date
    ? (groupedSchedules[format(date, 'yyyy-MM-dd')] || []).filter((s) => s.user_id !== user?.id)
    : [];

  const handleAcceptSuggestion = (suggestedOutfit: OutfitBySlots) => {
    setOutfit(suggestedOutfit);
  };

  const handleSchedule = async () => {
    if (!user || !date || filledSlots.length === 0) return;

    setIsSubmitting(true);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');

      // Save one schedule entry per filled slot
      await Promise.all(
        filledSlots.map((slot) =>
          addSchedule(user.id, outfit[slot]!.id, dateStr)
        )
      );

      setSuccess(true);
      toast.success(`Outfit agendado com ${filledSlots.length} ${filledSlots.length === 1 ? 'peça' : 'peças'}!`);

      // Refresh timeline
      const data = await getSchedulesGroupedByDate();
      setGroupedSchedules(data);

      setTimeout(() => {
        setSuccess(false);
        setOutfit({});
      }, 2000);
    } catch (error) {
      console.error('Error scheduling:', error);
      toast.error('Erro ao agendar. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = startOfDay(new Date());

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <h1 className="text-3xl font-bold tracking-tight text-ice-white">
          Agenda
        </h1>
        <p className="text-ice-muted">
          Monte seu outfit completo e veja o que o grupo vai vestir.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8">
        {/* Section 1: Montar outfit */}
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3 border-b border-glass-border pb-3">
            <h2 className="text-xl font-semibold text-ice-white">Montar meu outfit</h2>
          </div>

          <div className="p-5 rounded-2xl glass border border-glass-border space-y-6">
            {/* Step 1: Date */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-ice-muted">1. Selecione a data</label>
              <div className="bg-graphite-light rounded-xl p-2 border border-glass-border flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => isBefore(d, today)}
                  modifiers={{
                    fixed: (d) => isWednesday(d),
                  }}
                  modifiersClassNames={{
                    fixed: 'text-electric-blue font-bold bg-electric-blue/10 rounded-md',
                  }}
                  className="bg-transparent text-ice-white"
                  classNames={{
                    selected: 'bg-electric-blue text-white hover:bg-electric-blue hover:text-white focus:bg-electric-blue focus:text-white',
                    today: 'bg-graphite text-ice-white',
                  }}
                />
              </div>
            </div>

            {/* Step 2: Slots */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-ice-muted">2. Monte o look por peça</label>
                <SuggestOutfitButton
                  userClothes={clothes}
                  othersSchedules={othersSchedulesForDate}
                  onAccept={handleAcceptSuggestion}
                  date={date}
                />
              </div>

              <div className="space-y-2">
                {BODY_SLOTS.map((slot) => {
                  const Icon = slotIcons[slot];
                  const selected = outfit[slot];
                  const isActive = activeSlot === slot;

                  return (
                    <div key={slot}>
                      {/* Slot button */}
                      <motion.button
                        onClick={() => setActiveSlot(isActive ? null : slot)}
                        className={cn(
                          'w-full flex items-center gap-3 rounded-xl border p-3 transition-all duration-200',
                          isActive
                            ? 'border-electric-blue bg-electric-blue/5'
                            : selected
                              ? 'border-glass-border-hover bg-graphite-light'
                              : 'border-dashed border-glass-border hover:border-glass-border-hover',
                        )}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-lg flex-shrink-0',
                          selected ? 'bg-electric-blue/10' : 'bg-graphite-light',
                        )}>
                          <Icon className={cn('h-5 w-5', selected ? 'text-electric-blue' : 'text-ice-muted/50')} />
                        </div>

                        {selected ? (
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {selected.image_url && (
                              <div className="relative h-10 w-10 rounded-lg overflow-hidden flex-shrink-0">
                                <Image src={selected.image_url} alt={selected.name} fill className="object-cover" sizes="40px" unoptimized={selected.image_url.startsWith('http') && !selected.image_url.includes('supabase')} />
                              </div>
                            )}
                            <div className="min-w-0 flex-1 text-left">
                              <p className="text-sm font-medium text-ice-white truncate">{selected.name}</p>
                              <p className="text-[11px] text-ice-muted">{selected.category}</p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveSlot(slot);
                              }}
                              className="flex-shrink-0 p-1 rounded-full text-ice-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between flex-1">
                            <div className="text-left">
                              <p className="text-sm font-medium text-ice-muted">{BODY_SLOT_LABELS[slot]}</p>
                              <p className="text-[10px] text-ice-muted/50">
                                {getCategoriesForSlot(slot).join(', ')}
                              </p>
                            </div>
                            <ChevronDown className={cn(
                              'h-4 w-4 text-ice-muted transition-transform',
                              isActive && 'rotate-180 text-electric-blue',
                            )} />
                          </div>
                        )}
                      </motion.button>

                      {/* Expandable clothing picker */}
                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-2 pb-1">
                              {loadingClothes ? (
                                <div className="flex justify-center py-6">
                                  <Loader2 className="w-5 h-5 text-electric-blue animate-spin" />
                                </div>
                              ) : filteredClothes.length === 0 ? (
                                <div className="text-center py-6 rounded-xl bg-graphite-light/50 border border-dashed border-glass-border">
                                  <p className="text-sm text-ice-muted">
                                    Nenhuma peça de {BODY_SLOT_LABELS[slot].toLowerCase()} cadastrada.
                                  </p>
                                  <p className="text-xs text-ice-muted/50 mt-1">
                                    Cadastre no Guarda-Roupa primeiro.
                                  </p>
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                                  {filteredClothes.map((clothing) => (
                                    <motion.button
                                      key={clothing.id}
                                      onClick={() => handleSelectClothing(clothing)}
                                      whileHover={{ scale: 1.02 }}
                                      whileTap={{ scale: 0.97 }}
                                      className={cn(
                                        'flex items-center gap-2 rounded-xl border p-2 text-left transition-all',
                                        outfit[slot]?.id === clothing.id
                                          ? 'border-electric-blue bg-electric-blue/10'
                                          : 'border-glass-border bg-graphite hover:border-glass-border-hover',
                                      )}
                                    >
                                      <div className="relative h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-graphite-light">
                                        {clothing.image_url ? (
                                          <Image src={clothing.image_url} alt={clothing.name} fill className="object-cover" sizes="48px" unoptimized={clothing.image_url.startsWith('http') && !clothing.image_url.includes('supabase')} />
                                        ) : (
                                          <div className="flex h-full w-full items-center justify-center">
                                            <Icon className="h-5 w-5 text-ice-muted/20" />
                                          </div>
                                        )}
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-ice-white truncate">{clothing.name}</p>
                                        <p className="text-[10px] text-ice-muted truncate">{clothing.category}</p>
                                      </div>
                                    </motion.button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Preview + Confirm */}
            <div className="space-y-4 pt-4 border-t border-glass-border/50">
              {/* Mini preview */}
              {filledSlots.length > 0 && date && !success && (
                <OutfitMannequin outfit={outfit} showUser={false} compact />
              )}

              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center justify-center gap-2 p-3 bg-green-500/10 text-green-500 rounded-xl"
                  >
                    <Check className="w-5 h-5" />
                    <span className="font-medium">Outfit agendado com sucesso!</span>
                  </motion.div>
                ) : (
                  <motion.div key="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Button
                      onClick={handleSchedule}
                      disabled={!canSubmit || isSubmitting}
                      className="w-full bg-electric-blue hover:bg-electric-dim text-white h-12 rounded-xl text-base"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        `Confirmar outfit ${date ? `para ${format(date, "dd/MM")}` : ''}`
                      )}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.section>

        {/* Section 2: Group timeline */}
        <motion.section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3 border-b border-glass-border pb-3">
            <h2 className="text-xl font-semibold text-ice-white">Agenda do grupo</h2>
          </div>

          <div className="bg-graphite-light/30 rounded-2xl p-6 border border-glass-border">
            {loadingSchedules ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 text-electric-blue animate-spin" />
              </div>
            ) : (
              <ScheduleTimeline
                groupedSchedules={groupedSchedules}
                onDelete={async () => {
                  const data = await getSchedulesGroupedByDate();
                  setGroupedSchedules(data);
                }}
              />
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
