/**
 * AI Clothing Analysis — Service Entry Point
 *
 * This module decouples the AI provider from the rest of the app.
 * To swap providers, just change the import and instantiation below.
 *
 * Supported providers:
 *   - GeminiAnalyzer (default, free tier)
 *   - Future: OpenAIAnalyzer, HuggingFaceAnalyzer, OllamaAnalyzer
 */

import { GeminiAnalyzer } from './gemini'
import type { ClothingAnalyzer, ClothingAnalysis } from './types'

export type { ClothingAnalysis, ClothingAnalyzer }

/** Factory — returns the configured analyzer instance */
export function createAnalyzer(): ClothingAnalyzer {
  // Swap this line to change AI providers
  return new GeminiAnalyzer()
}
