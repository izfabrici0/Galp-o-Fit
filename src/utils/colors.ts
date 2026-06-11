// ============================================================
// Color Utilities — Maps pt-BR color names to hex and Tailwind classes
// ============================================================

/** Map of pt-BR color names to hex values */
export const colorMap: Record<string, string> = {
  Preto: '#000000',
  Branco: '#FFFFFF',
  Azul: '#2563EB',
  Vermelho: '#DC2626',
  Verde: '#16A34A',
  Cinza: '#6B7280',
  Marrom: '#78350F',
  Bege: '#D4A574',
  Rosa: '#EC4899',
  Amarelo: '#EAB308',
  Roxo: '#7C3AED',
  Laranja: '#EA580C',
  Vinho: '#7F1D1D',
  'Azul Marinho': '#1E3A5F',
  'Azul Claro': '#93C5FD',
  'Verde Escuro': '#14532D',
  'Verde Claro': '#86EFAC',
  'Cinza Claro': '#D1D5DB',
  'Cinza Escuro': '#374151',
  Dourado: '#CA8A04',
  Prata: '#9CA3AF',
  Coral: '#F87171',
  Salmão: '#FB923C',
  Lilás: '#C084FC',
  Creme: '#FEF3C7',
}

/** Map of pt-BR color names to Tailwind bg classes */
const tailwindClassMap: Record<string, string> = {
  Preto: 'bg-black',
  Branco: 'bg-white',
  Azul: 'bg-blue-600',
  Vermelho: 'bg-red-600',
  Verde: 'bg-green-600',
  Cinza: 'bg-gray-500',
  Marrom: 'bg-amber-900',
  Bege: 'bg-amber-300',
  Rosa: 'bg-pink-500',
  Amarelo: 'bg-yellow-500',
  Roxo: 'bg-violet-600',
  Laranja: 'bg-orange-600',
  Vinho: 'bg-red-900',
  'Azul Marinho': 'bg-blue-900',
  'Azul Claro': 'bg-blue-300',
  'Verde Escuro': 'bg-green-900',
  'Verde Claro': 'bg-green-300',
  'Cinza Claro': 'bg-gray-300',
  'Cinza Escuro': 'bg-gray-700',
  Dourado: 'bg-yellow-600',
  Prata: 'bg-gray-400',
  Coral: 'bg-red-400',
  Salmão: 'bg-orange-400',
  Lilás: 'bg-purple-400',
  Creme: 'bg-amber-100',
}

/**
 * Returns the hex colour value for a given pt-BR colour name.
 * Falls back to medium gray if the name is unknown.
 */
export function getColorHex(colorName: string): string {
  return colorMap[colorName] ?? '#6B7280'
}

/**
 * Returns the Tailwind `bg-*` class for a given pt-BR colour name.
 * Falls back to `bg-gray-500` if the name is unknown.
 */
export function getColorClass(colorName: string): string {
  return tailwindClassMap[colorName] ?? 'bg-gray-500'
}
