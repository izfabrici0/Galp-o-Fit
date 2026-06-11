import { GoogleGenerativeAI } from '@google/generative-ai'
import type { ScheduleWithDetails } from '@/types'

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

  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  if (!apiKey) return []

  try {
    const ai = new GoogleGenerativeAI(apiKey)
    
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
    const model = ai.getGenerativeModel({ model: 'gemini-3.5-flash' })
    const response = await model.generateContent([
      PROMPT + '\n\n' + payload
    ])

    const text = response.response.text().trim()
    const cleaned = text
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
