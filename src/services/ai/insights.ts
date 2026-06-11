import { GoogleGenAI } from '@google/genai'
import type { ScheduleWithDetails } from '@/types'

const MODELS = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
]

const PROMPT = `Você é um analista de moda especialista em dinâmicas de escritório.
Estou te enviando uma lista dos looks agendados pelos meus colegas de trabalho para um dia específico.

Sua tarefa:
Analise essas roupas e gere de 2 a 3 "insights" (observações inteligentes e curtas) sobre como a equipe está se vestindo para este dia.
Os insights devem focar na visão do grupo.

Exemplos do que buscar:
- Predominância de alguma cor ("Muitos looks escuros nesta quarta")
- Nível de formalidade ("A equipe adotou um estilo mais casual hoje")
- Tendências em comum ("Grande concentração de calças jeans e camisetas")

Regras IMPORTANTES:
- Retorne EXCLUSIVAMENTE um JSON válido com um array de strings chamado "insights".
- Cada string deve ser um insight direto, curto e interessante (máximo de 15 palavras).
- Sem explicações, sem texto fora do JSON.
- Tudo em português do Brasil.`

// In-memory cache to prevent excessive API calls
const insightsCache = new Map<string, { data: string[]; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export async function generateDateInsights(
  date: string,
  schedules: ScheduleWithDetails[]
): Promise<string[]> {
  // Need at least 1 person to have insights
  if (schedules.length < 1) return []

  const cacheKey = `${date}-${schedules.length}`
  const cached = insightsCache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY
  if (!apiKey) return []

  try {
    const ai = new GoogleGenAI({ apiKey })
    
    const clothesData = schedules.map(s => {
      const pData = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles
      const cData = Array.isArray(s.clothes) ? s.clothes[0] : s.clothes
      
      return {
        user: pData?.full_name || 'Usuário',
        clothingName: cData?.name,
        category: cData?.category,
        color: cData?.color,
        style: cData?.style ?? 'Desconhecido',
        formality: cData?.formality ?? 5
      }
    })

    const payload = JSON.stringify(clothesData, null, 2)
    
    let lastError: Error | null = null
    let responseText = ''

    for (const modelName of MODELS) {
      try {
        console.log(`[AI Insights] Trying model: ${modelName}`)
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [PROMPT + '\n\n' + payload]
        })
        responseText = (response.text || '').trim()
        console.log(`[AI Insights] Success with model: ${modelName}`)
        break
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
          console.warn(`[AI Insights] Error on ${modelName}: ${msg}. Trying next...`)
          continue
        }
        throw error
      }
    }

    if (!responseText) {
      throw lastError || new Error('Todos os modelos de IA falharam nos insights.')
    }

    const cleaned = responseText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim()

    const parsed = JSON.parse(cleaned)
    if (parsed.insights && Array.isArray(parsed.insights)) {
      insightsCache.set(cacheKey, { data: parsed.insights, timestamp: Date.now() })
      return parsed.insights
    }
    
    return []
  } catch (error) {
    console.error('[AI Insights Error]', error)
    return []
  }
}
