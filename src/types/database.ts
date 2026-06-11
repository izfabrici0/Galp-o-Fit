// ============================================================
// Database Types — Galpão Fit
// Maps directly to Supabase tables: profiles, clothes, outfits_schedule
// ============================================================

/** Row type for the `profiles` table */
export interface Profile {
  id: string
  username: string
  full_name: string
  avatar_url: string | null
  created_at: string
}

/** Row type for the `clothes` table */
export interface Clothing {
  id: string
  name: string
  category: string
  color: string
  brand: string | null
  description: string | null
  image_url: string | null
  model_3d_url: string | null
  owner_id: string
  created_at: string
  
  // Premium Engine Fields
  style?: string | null
  formality?: number | null // 1 to 10
  season?: string | null
  confidence?: number | null // 0 to 100
}

/** Row type for the `outfits_schedule` table */
export interface OutfitSchedule {
  id: string
  user_id: string
  clothing_id: string
  work_date: string
  created_at: string
}

// ============================================================
// Joined / Composite Types
// ============================================================

/** Schedule row with its related profile and clothing data */
export type ScheduleWithDetails = OutfitSchedule & {
  profiles: Profile
  clothes: Clothing
}

/** Clothing row with its owner profile */
export type ClothingWithOwner = Clothing & {
  profiles: Profile
}

// ============================================================
// Body Slots — Mannequin System
// ============================================================

export type BodySlot = 'corpo' | 'calça' | 'pé'

export const BODY_SLOT_LABELS: Record<BodySlot, string> = {
  corpo: 'Corpo',
  calça: 'Calça',
  pé: 'Pé',
}

export const BODY_SLOT_ICONS: Record<BodySlot, string> = {
  corpo: '👕',
  calça: '👖',
  pé: '👟',
}

export const BODY_SLOTS: BodySlot[] = ['corpo', 'calça', 'pé']

/** Maps each clothing category to its body slot */
const CATEGORY_TO_SLOT: Record<string, BodySlot> = {
  Camiseta: 'corpo',
  Camisa: 'corpo',
  Polo: 'corpo',
  Blazer: 'corpo',
  Jaqueta: 'corpo',
  Moletom: 'corpo',
  Suéter: 'corpo',
  Colete: 'corpo',
  Calça: 'calça',
  Bermuda: 'calça',
  Tênis: 'pé',
  Sapato: 'pé',
  Outro: 'corpo',
}

/** Get the body slot for a clothing category */
export function getCategorySlot(category: string): BodySlot {
  return CATEGORY_TO_SLOT[category] ?? 'corpo'
}

/** Get all categories that belong to a specific body slot */
export function getCategoriesForSlot(slot: BodySlot): string[] {
  return Object.entries(CATEGORY_TO_SLOT)
    .filter(([, s]) => s === slot)
    .map(([cat]) => cat)
}

/** An outfit grouped by body slots */
export interface OutfitBySlots {
  corpo?: Clothing
  calça?: Clothing
  pé?: Clothing
}

// ============================================================
// Constants
// ============================================================

/** Available clothing categories (pt-BR) */
export const CLOTHING_CATEGORIES = [
  'Camiseta',
  'Camisa',
  'Polo',
  'Calça',
  'Bermuda',
  'Jaqueta',
  'Blazer',
  'Moletom',
  'Suéter',
  'Colete',
  'Tênis',
  'Sapato',
  'Outro',
] as const

export type ClothingCategory = (typeof CLOTHING_CATEGORIES)[number]

/** Available clothing styles */
export const CLOTHING_STYLES = [
  'Casual',
  'Casual Business',
  'Social',
  'Esportivo',
  'Streetwear',
] as const

export type ClothingStyle = (typeof CLOTHING_STYLES)[number]

/** Available clothing seasons */
export const CLOTHING_SEASONS = ['Verão', 'Inverno', 'Todas'] as const

export type ClothingSeason = (typeof CLOTHING_SEASONS)[number]
