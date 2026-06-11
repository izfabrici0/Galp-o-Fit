'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { LogOut, Shirt, CalendarDays, Camera, Loader2, Pencil, Check, X, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { getProfileStats, uploadAvatar, updateProfile } from '@/services/profile';
import { getMyUpcomingSchedules } from '@/services/schedule';
import { ClothingCard } from '@/components/clothing/ClothingCard';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import type { ScheduleWithDetails } from '@/types';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ProfilePage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile, loading: loadingProfile, refreshProfile } = useProfile();
  
  const [stats, setStats] = useState({ clothesCount: 0, schedulesCount: 0 });
  const [upcomingSchedules, setUpcomingSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  // Inline edit states
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      try {
        const [statsData, schedulesData] = await Promise.all([
          getProfileStats(user.id),
          getMyUpcomingSchedules()
        ]);
        setStats(statsData);
        setUpcomingSchedules(schedulesData);
      } catch (error) {
        console.error('Error loading profile data:', error);
      } finally {
        setLoadingData(false);
      }
    }
    loadData();
  }, [user]);

  // Sync edit fields when profile loads
  useEffect(() => {
    if (profile) {
      setEditName(profile.full_name ?? '');
      setEditUsername(profile.username ?? '');
    }
  }, [profile]);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setUploadingAvatar(true);
    try {
      await uploadAvatar(user.id, file);
      await refreshProfile();
      toast.success('Avatar atualizado com sucesso!');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Erro ao fazer upload do avatar.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveName = async () => {
    if (!user || !editName.trim()) return;
    setSavingEdit(true);
    try {
      await updateProfile(user.id, { full_name: editName.trim() });
      await refreshProfile();
      setIsEditingName(false);
      toast.success('Nome atualizado!');
    } catch {
      toast.error('Erro ao atualizar nome.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveUsername = async () => {
    if (!user || !editUsername.trim()) return;
    setSavingEdit(true);
    try {
      await updateProfile(user.id, { username: editUsername.trim().toLowerCase() });
      await refreshProfile();
      setIsEditingUsername(false);
      toast.success('Username atualizado!');
    } catch {
      toast.error('Erro ao atualizar username.');
    } finally {
      setSavingEdit(false);
    }
  };

  const getInitials = (name: string | null | undefined) =>
    (name ?? '?')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

  const statCards = [
    { icon: Shirt, value: stats.clothesCount, label: 'Roupas cadastradas', color: 'from-blue-500/20 to-blue-600/5' },
    { icon: CalendarDays, value: stats.schedulesCount, label: 'Agendamentos', color: 'from-violet-500/20 to-violet-600/5' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12">
      {/* Profile Header */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center md:items-start gap-8"
      >
        {/* Avatar */}
        <div className="relative group">
          <Avatar className="w-32 h-32 border-4 border-graphite shadow-premium">
            <AvatarImage src={profile?.avatar_url ?? undefined} className="object-cover" />
            <AvatarFallback className="bg-graphite-light text-2xl text-ice-muted">
              {profile ? getInitials(profile.full_name) : <Loader2 className="w-8 h-8 animate-spin" />}
            </AvatarFallback>
          </Avatar>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            className="absolute bottom-0 right-0 w-10 h-10 bg-electric-blue rounded-full flex items-center justify-center text-white shadow-lg hover:bg-electric-dim transition-colors disabled:opacity-50"
          >
            {uploadingAvatar ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Camera className="w-5 h-5" />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
        </div>

        {/* Info */}
        <div className="flex-1 text-center md:text-left space-y-4">
          <div className="space-y-2">
            {loadingProfile ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-48 mx-auto md:mx-0 bg-graphite-light" />
                <Skeleton className="h-5 w-32 mx-auto md:mx-0 bg-graphite-light" />
              </div>
            ) : (
              <>
                {/* Editable name */}
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  {isEditingName ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-9 w-56 bg-graphite-light border-glass-border text-ice-white"
                        autoFocus
                      />
                      <button onClick={handleSaveName} disabled={savingEdit} className="text-green-400 hover:text-green-300">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setIsEditingName(false); setEditName(profile?.full_name ?? ''); }} className="text-ice-muted hover:text-red-400">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-3xl font-bold text-ice-white">{profile?.full_name}</h1>
                      <button onClick={() => setIsEditingName(true)} className="text-ice-muted/40 hover:text-ice-muted transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Editable username */}
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  {isEditingUsername ? (
                    <div className="flex items-center gap-2">
                      <span className="text-electric-blue">@</span>
                      <Input
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                        className="h-8 w-40 bg-graphite-light border-glass-border text-electric-blue text-sm"
                        autoFocus
                      />
                      <button onClick={handleSaveUsername} disabled={savingEdit} className="text-green-400 hover:text-green-300">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setIsEditingUsername(false); setEditUsername(profile?.username ?? ''); }} className="text-ice-muted hover:text-red-400">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-electric-blue font-medium">@{profile?.username}</p>
                      <button onClick={() => setIsEditingUsername(true)} className="text-ice-muted/40 hover:text-ice-muted transition-colors">
                        <Pencil className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>

                {/* Member since */}
                {profile?.created_at && (
                  <div className="flex items-center gap-1.5 justify-center md:justify-start text-xs text-ice-muted/60">
                    <Clock className="w-3 h-3" />
                    <span>Membro desde {format(parseISO(profile.created_at), "MMMM 'de' yyyy", { locale: ptBR })}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Stats cards — improved */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            {statCards.map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center gap-3 bg-gradient-to-br ${stat.color} backdrop-blur-sm px-5 py-3 rounded-2xl border border-glass-border`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-ice-muted" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-ice-white leading-none">
                    {loadingData ? <Loader2 className="w-4 h-4 animate-spin" /> : stat.value}
                  </p>
                  <p className="text-[11px] text-ice-muted mt-0.5">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div className="flex justify-center md:justify-end w-full md:w-auto">
          <Button
            variant="destructive"
            className="gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 border border-red-500/20"
            onClick={handleSignOut}
          >
            <LogOut className="w-4 h-4" />
            Sair da conta
          </Button>
        </div>
      </motion.section>

      <hr className="border-glass-border" />

      {/* Upcoming Schedules */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-6"
      >
        <h2 className="text-xl font-semibold text-ice-white">Meus próximos visuais</h2>
        
        {loadingData ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-2xl bg-graphite-light" />
            ))}
          </div>
        ) : upcomingSchedules.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingSchedules.map((schedule, i) => (
              <motion.div
                key={schedule.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05 }}
              >
                <ClothingCard
                  clothing={schedule.clothes}
                  date={schedule.work_date}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-graphite-light/30 rounded-2xl border border-glass-border border-dashed">
            <CalendarDays className="w-12 h-12 text-ice-muted/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-ice-white mb-1">Nenhum visual planejado</h3>
            <p className="text-sm text-ice-muted mb-6">Você ainda não agendou nenhum visual para os próximos dias.</p>
            <Button
              onClick={() => router.push('/schedule')}
              className="bg-electric-blue hover:bg-electric-dim text-white"
            >
              Planejar agora
            </Button>
          </div>
        )}
      </motion.section>
    </div>
  );
}
