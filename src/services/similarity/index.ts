import type { Clothing } from '@/types'
import { getColorHex } from '@/utils/colors'

export interface SimilarityResult {
  score: number // 0 to 100
  level: 'baixa' | 'moderada' | 'alta'
  reasons: string[]
}

/**
 * Converts a hex color string to RGB.
 */
function hexToRgb(hex: string): [number, number, number] | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16),
      ]
    : null
}

/**
 * Calculates Euclidean distance between two RGB colors.
 * Max distance is sqrt(255^2 * 3) ≈ 441.67
 */
function colorDistance(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1)
  const rgb2 = hexToRgb(hex2)
  if (!rgb1 || !rgb2) return 100 // fallback to maximum difference

  const r = rgb1[0] - rgb2[0]
  const g = rgb1[1] - rgb2[1]
  const b = rgb1[2] - rgb2[2]

  const distance = Math.sqrt(r * r + g * g + b * b)
  // Normalize to 0-100 where 0 is identical and 100 is complete opposite
  return (distance / 441.67) * 100
}

/**
 * Calculates similarity between two pieces of clothing.
 * Higher score (closer to 100) means more similar.
 */
export function calculateSimilarity(c1: Clothing, c2: Clothing): SimilarityResult {
  let score = 0
  const reasons: string[] = []

  // 1. Category (Weight: 30%)
  if (c1.category === c2.category) {
    score += 30
    reasons.push(`Mesma categoria (${c1.category})`)
  }

  // 2. Color (Weight: 35%)
  const c1Hex = c1.color?.startsWith('#') ? c1.color : getColorHex(c1.color ?? '')
  const c2Hex = c2.color?.startsWith('#') ? c2.color : getColorHex(c2.color ?? '')
  
  if (c1Hex && c2Hex) {
    const distance = colorDistance(c1Hex, c2Hex)
    const colorSimilarity = 100 - distance // 100 is identical
    const colorScore = (colorSimilarity / 100) * 35
    score += colorScore

    if (colorSimilarity > 85) {
      reasons.push('Cores muito parecidas')
    }
  }

  // 3. Style (Weight: 20%)
  if (c1.style && c2.style && c1.style === c2.style) {
    score += 20
    reasons.push(`Mesmo estilo (${c1.style})`)
  }

  // 4. Formality (Weight: 15%)
  const f1 = c1.formality ?? 5
  const f2 = c2.formality ?? 5
  const formalityDiff = Math.abs(f1 - f2)
  const formalitySimilarity = 100 - (formalityDiff / 9) * 100
  score += (formalitySimilarity / 100) * 15

  if (formalityDiff <= 1) {
    reasons.push('Nível de formalidade idêntico')
  }

  // Round final score
  score = Math.round(score)

  // Determine level
  let level: SimilarityResult['level'] = 'baixa'
  if (score > 70) {
    level = 'alta'
  } else if (score > 35) {
    level = 'moderada'
  }

  // Deduplicate and fallback reason
  const uniqueReasons = Array.from(new Set(reasons))
  if (uniqueReasons.length === 0) {
    uniqueReasons.push('Peças distintas')
  }

  return { score, level, reasons: uniqueReasons }
}

/**
 * Checks a specific outfit against all other scheduled outfits for a given day.
 * Returns the highest similarity found.
 */
export function checkDailySimilarity(
  targetClothing: Clothing,
  otherClothesScheduled: Clothing[]
): { highestResult: SimilarityResult | null; comparisons: number } {
  if (otherClothesScheduled.length === 0) {
    return { highestResult: null, comparisons: 0 }
  }

  let highestScore = -1
  let highestResult: SimilarityResult | null = null

  for (const other of otherClothesScheduled) {
    // Prevent comparing with itself
    if (other.id === targetClothing.id) continue

    const result = calculateSimilarity(targetClothing, other)
    if (result.score > highestScore) {
      highestScore = result.score
      highestResult = result
    }
  }

  return {
    highestResult,
    comparisons: otherClothesScheduled.length
  }
}
