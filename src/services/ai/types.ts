/**
 * AI Clothing Analysis — Type Definitions
 *
 * Shared interface for all AI providers. Any new provider (OpenAI, Hugging Face,
 * local Ollama, etc.) must return data conforming to ClothingAnalysis.
 */

/** The structured result returned by any AI clothing analyzer */
export interface ClothingAnalysis {
  /** Suggested name for the item, e.g. "Polo Azul Royal" */
  name: string

  /** One of the app's CLOTHING_CATEGORIES, e.g. "Polo", "Camiseta", "Tênis" */
  category: string

  /** Predominant color as a hex code, e.g. "#1e3a5f" */
  color: string

  /** Style tag, e.g. "Casual", "Social" */
  style: string

  /** Formality score from 1 to 10 */
  formality: number

  /** Season: "Verão", "Inverno", or "Todas" */
  season: string

  /** Confidence score from 0 to 100 */
  confidence: number

  /** Short description in pt-BR (1-2 sentences) */
  description: string
}

/** The contract every AI provider must implement */
export interface ClothingAnalyzer {
  analyze(imageBase64: string, mimeType: string): Promise<ClothingAnalysis>
}
