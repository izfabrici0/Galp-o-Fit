/**
 * AI Clothing Analyzer — Google Gemini Provider
 *
 * Uses the new @google/genai SDK.
 * Tries multiple models as fallback in case of quota limits.
 */

import { GoogleGenAI } from '@google/genai'
import type { ClothingAnalyzer, ClothingAnalysis } from './types'
import { CLOTHING_CATEGORIES, CLOTHING_STYLES, CLOTHING_SEASONS } from '@/types'

/** Models to try, in order of preference */
const MODELS = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
]

const PROMPT = `Você é um especialista em moda e análise de roupas.

Analise a imagem da peça de roupa enviada e retorne EXCLUSIVAMENTE um JSON válido (sem markdown, sem \`\`\`, sem texto extra) com a seguinte estrutura:

{
  "name": "Nome descritivo da peça em português (ex: Camisa Social Azul Slim)",
  "category": "Uma das categorias: ${CLOTHING_CATEGORIES.join(', ')}",
  "color": "Cor predominante como código hexadecimal (ex: #1e3a5f)",
  "style": "Um dos estilos: ${CLOTHING_STYLES.join(', ')}",
  "formality": <número inteiro de 1 a 10 indicando o nível de formalidade>,
  "season": "Uma das estações: ${CLOTHING_SEASONS.join(', ')}",
  "confidence": <número inteiro de 0 a 100 indicando sua certeza na análise>,
  "description": "Descrição curta em português (1-2 frases) sobre a peça, material aparente e ocasiões de uso"
}

Regras:
- category, style e season DEVEM ser exatamente uma das opções listadas
- color DEVE ser um código hex válido
- Responda APENAS com o JSON, sem nenhum texto antes ou depois
- Todos os textos em português brasileiro`

export class GeminiAnalyzer implements ClothingAnalyzer {
  private ai: GoogleGenAI

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY ou GOOGLE_GEMINI_API_KEY não configurada. Adicione ao painel do Vercel.'
      )
    }
    console.log(`[GeminiInit] Using API key prefix: ${apiKey.substring(0, 8)}... (length: ${apiKey.length})`)
    this.ai = new GoogleGenAI({ apiKey })
  }

  async analyze(imageBase64: string, mimeType: string): Promise<ClothingAnalysis> {
    let lastError: Error | null = null

    for (const modelName of MODELS) {
      try {
        console.log(`[AI] Trying model: ${modelName}`)

        const response = await this.ai.models.generateContent({
          model: modelName,
          contents: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            PROMPT,
          ],
        })

        const text = (response.text || '').trim()

        // Strip markdown fences if Gemini wraps the JSON
        const cleaned = text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim()

        const parsed = JSON.parse(cleaned) as ClothingAnalysis

        // Validate category — fallback to "Outro" if not recognized
        if (!CLOTHING_CATEGORIES.includes(parsed.category as typeof CLOTHING_CATEGORIES[number])) {
          parsed.category = 'Outro'
        }

        // Validate style
        if (!CLOTHING_STYLES.includes(parsed.style as typeof CLOTHING_STYLES[number])) {
          parsed.style = 'Casual'
        }

        // Validate season
        if (!CLOTHING_SEASONS.includes(parsed.season as typeof CLOTHING_SEASONS[number])) {
          parsed.season = 'Todas'
        }

        // Ensure color is a valid hex
        if (!parsed.color?.startsWith('#')) {
          parsed.color = '#3B82F6'
        }

        // Ensure numbers
        parsed.formality = Math.max(1, Math.min(10, parsed.formality || 5))
        parsed.confidence = Math.max(0, Math.min(100, parsed.confidence || 80))

        console.log(`[AI] Success with model: ${modelName}`)
        return parsed
      } catch (error) {
        lastError = error as Error
        const msg = (error as Error).message ?? ''

        // Try the next model for rate limits, quota limits, deprecated models, or API Gateway blocks (like API_KEY_INVALID on exceeded quota)
        if (
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('404') ||
          msg.includes('400') ||
          msg.includes('NOT_FOUND') ||
          msg.includes('quota') ||
          msg.includes('API_KEY_INVALID') ||
          msg.includes('API key not valid') ||
          msg.includes('Too Many Requests') ||
          msg.includes('overloaded')
        ) {
          console.warn(`[AI] Error on ${modelName}: ${msg}. Trying next...`)
          continue
        }

        // For other errors, throw immediately
        throw error
      }
    }

    // All models failed
    throw lastError || new Error(
      'Todos os modelos estão com limite de cota. Aguarde 1 minuto e tente novamente.'
    )
  }
}
