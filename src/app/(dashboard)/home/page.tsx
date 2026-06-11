'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { format, parseISO, isWednesday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, Sparkles, ArrowRight } from 'lucide-react';
import { getUpcomingSchedules } from '@/services/schedule';
import { OutfitMannequin } from '@/components/outfit/OutfitMannequin';
import type { ScheduleWithDetails, OutfitBySlots, Profile } from '@/types';
import { getCategorySlot } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AIInsightsCard } from '@/components/feed/AIInsightsCard';
import { checkDailySimilarity } from '@/services/similarity';
import { SimilarityBadge } from '@/components/similarity/SimilarityBadge';

interface UserOutfit {
  profile: Profile
  outfit: OutfitBySlots
}

/** Group schedules by (work_date, user_id) and build outfit objects */
function groupSchedulesIntoOutfits(
  schedules: ScheduleWithDetails[]
): Record<string, UserOutfit[]> {
  const dateMap: Record<string, Record<string, { profile: Profile; outfit: OutfitBySlots }>> = {};

  for (const schedule of schedules) {
    const dateKey = schedule.work_date;
    const userId = schedule.user_id;

    if (!dateMap[dateKey]) dateMap[dateKey] = {};
    if (!dateMap[dateKey][userId]) {
      const profileData = Array.isArray(schedule.profiles) ? schedule.profiles[0] : schedule.profiles;
      dateMap[dateKey][userId] = {
        profile: profileData,
        outfit: {},
      };
    }

    const clothingData = Array.isArray(schedule.clothes) ? schedule.clothes[0] : schedule.clothes;
    const slot = getCategorySlot(clothingData.category);
    // First item in the slot wins (no overwrite)
    if (!dateMap[dateKey][userId].outfit[slot]) {
      dateMap[dateKey][userId].outfit[slot] = clothingData;
    }
  }

  const result: Record<string, UserOutfit[]> = {};
  for (const [dateKey, users] of Object.entries(dateMap)) {
    result[dateKey] = Object.values(users);
  }
  return result;
}

/* Skeleton */
function SkeletonMannequin() {
  return (
    <div className="rounded-2xl border border-glass-border bg-graphite p-4 animate-pulse w-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-8 w-8 rounded-full bg-graphite-light skeleton-shimmer" />
        <div className="h-4 w-24 rounded bg-graphite-light skeleton-shimmer" />
      </div>
      <div className="space-y-2">
        <div className="h-20 rounded-xl bg-graphite-light skeleton-shimmer" />
        <div className="h-20 rounded-xl bg-graphite-light skeleton-shimmer" />
        <div className="h-20 rounded-xl bg-graphite-light skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [outfitsByDate, setOutfitsByDate] = useState<Record<string, UserOutfit[]>>({});
  const [rawSchedulesByDate, setRawSchedulesByDate] = useState<Record<string, ScheduleWithDetails[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const schedules = await getUpcomingSchedules();
        const grouped = groupSchedulesIntoOutfits(schedules);
        setOutfitsByDate(grouped);

        const rawGrouped: Record<string, ScheduleWithDetails[]> = {};
        schedules.forEach(s => {
          if (!rawGrouped[s.work_date]) rawGrouped[s.work_date] = [];
          rawGrouped[s.work_date].push(s);
        });
        setRawSchedulesByDate(rawGrouped);
      } catch (error) {
        console.error('Error loading schedules:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const dates = Object.keys(outfitsByDate).sort();
  const hasSchedules = dates.length > 0;
  const totalOutfits = dates.reduce((sum, d) => sum + outfitsByDate[d].length, 0);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h1 className="text-3xl font-bold tracking-tight text-ice-white">
            Quem vai usar o quê?
          </h1>
          <p className="text-ice-muted">
            Visualize o outfit completo de cada pessoa nos próximos dias presenciais.
          </p>
        </motion.div>

        <div className="flex items-center gap-3">
          {hasSchedules && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full glass-light border border-glass-border shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-electric-blue" />
              <span className="text-sm font-medium text-ice-white">
                {totalOutfits} {totalOutfits === 1 ? 'outfit' : 'outfits'}
              </span>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              onClick={() => router.push('/schedule')}
              size="sm"
              className="bg-electric-blue hover:bg-electric-dim text-white gap-1.5"
            >
              Montar outfit
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-16">
          {[1, 2].map((section) => (
            <div key={section} className="space-y-6">
              <div className="flex items-center gap-3 border-b border-glass-border pb-3">
                <div className="h-6 w-64 rounded bg-graphite-light skeleton-shimmer" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <SkeletonMannequin key={i} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : hasSchedules ? (
        <div className="space-y-16">
          {dates.map((dateStr, sectionIndex) => {
            const userOutfits = outfitsByDate[dateStr];
            const date = parseISO(dateStr);
            const isFixed = isWednesday(date);

            return (
              <motion.section
                key={dateStr}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: sectionIndex * 0.1 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 border-b border-glass-border pb-3">
                  <h2 className="text-xl font-semibold text-ice-white capitalize">
                    {format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                  </h2>
                  {isFixed && (
                    <Badge variant="secondary" className="bg-electric-blue/10 text-electric-blue border-electric-blue/20">
                      Dia fixo
                    </Badge>
                  )}
                  <span className="text-xs text-ice-muted ml-auto">
                    {userOutfits.length} {userOutfits.length === 1 ? 'pessoa' : 'pessoas'}
                  </span>
                </div>

                <AIInsightsCard date={dateStr} schedules={rawSchedulesByDate[dateStr] || []} />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userOutfits.map((userOutfit, index) => {
                    let maxSim: any = null;
                    if (userOutfit.outfit.corpo) {
                      const others = userOutfits
                        .filter(uo => uo.profile.id !== userOutfit.profile.id && uo.outfit.corpo)
                        .map(uo => uo.outfit.corpo!);
                      const simRes = checkDailySimilarity(userOutfit.outfit.corpo, others);
                      if (simRes.highestResult && simRes.highestResult.score >= 35) {
                        maxSim = simRes.highestResult;
                      }
                    }

                    return (
                      <motion.div
                        key={userOutfit.profile.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: index * 0.08 }}
                        className="flex flex-col"
                      >
                        <OutfitMannequin
                          outfit={userOutfit.outfit}
                          profile={userOutfit.profile}
                          showUser
                        />
                        {maxSim && (
                          <div className="mt-3 flex justify-center">
                            <SimilarityBadge result={maxSim} />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-32 text-center"
        >
          <div className="w-20 h-20 rounded-3xl bg-graphite border border-glass-border flex items-center justify-center mb-6">
            <CalendarDays className="w-10 h-10 text-ice-muted/50" />
          </div>
          <h3 className="text-xl font-semibold text-ice-white mb-2">
            Nenhum outfit agendado
          </h3>
          <p className="text-ice-muted max-w-sm mx-auto mb-8">
            O grupo ainda não montou os outfits para os próximos dias presenciais.
          </p>
          <Button
            onClick={() => router.push('/schedule')}
            className="bg-electric-blue hover:bg-electric-dim text-white gap-2"
          >
            Montar meu outfit
            <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
