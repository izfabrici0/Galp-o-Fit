import { GoogleGenAI } from '@google/genai'
import type { Clothing, OutfitBySlots, ScheduleWithDetails } from '@/types'
import { fetchDailyWeather } from '@/services/weather'

const MODELS = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
]

const PROMPT = `Você é um personal stylist para ambiente de escritório.
Sua tarefa é sugerir UMA combinação de roupas para o usuário vestir no dia selecionado, levando em consideração a temperatura e condições climáticas informadas abaixo.

DADOS FORNECIDOS:
1. "wardrobe": Lista de roupas disponíveis no guarda-roupa do usuário.
2. "others": Roupas que outras pessoas já vão usar no mesmo dia (para evitar repetir muito a mesma cor/estilo).
3. "weather": Condições climáticas para o dia sugerido (se disponível).

OBJETIVO:
Crie um look combinando no máximo UMA peça de "corpo", UMA de "calça" e UMA de "pé".
Escolha as peças que criam o melhor contraste visual, nível de formalidade adequado para o trabalho e conforto térmico para o clima informado.
Regra de Clima:
- Se estiver frio (temperatura abaixo de 19°C) ou chovendo, priorize casacos, jaquetas, moletons, suéteres e calças compridas.
- Se estiver quente (temperatura acima de 23°C), priorize camisetas, polos e bermudas elegantes ou tecidos leves.

REGRAS:
- Retorne EXCLUSIVAMENTE um JSON válido. Sem markdown.
- Formato esperado:
{
  "corpoId": "id-da-peca",
  "calcaId": "id-da-peca",
  "peId": "id-da-peca",
  "reason": "Explicação curta (max 15 palavras) justificando a escolha e citando o conforto para o clima."
}
- Se não houver opção para algum slot (ex: não tem calçado), retorne null para aquele ID.
- Escolha peças APENAS da lista "wardrobe" fornecida.`

export async function suggestOutfit(
  userClothes: Clothing[],
  othersSchedules: ScheduleWithDetails[],
  date?: string,
  coords?: { latitude: number; longitude: number }
): Promise<{ outfit: OutfitBySlots; reason: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY
  if (!apiKey || userClothes.length === 0) return null

  try {
    const ai = new GoogleGenAI({ apiKey })

    const others = othersSchedules.map(s => {
      const cData = Array.isArray(s.clothes) ? s.clothes[0] : s.clothes;
      return {
        name: cData?.name,
        color: cData?.color,
        style: cData?.style
      }
    })

    // Fetch weather if coordinates and date are provided
    let weatherStr = 'Não disponível'
    if (coords && date) {
      const weather = await fetchDailyWeather(coords.latitude, coords.longitude, date)
      if (weather) {
        weatherStr = `${weather.condition}, Mínima de ${weather.tempMin}°C, Máxima de ${weather.tempMax}°C`
      }
    }

    const payload = JSON.stringify({
      wardrobe: userClothes.map(c => ({
        id: c.id,
        name: c.name,
        category: c.category,
        color: c.color,
        brand: c.brand,
        style: c.style,
        formality: c.formality,
        season: c.season
      })),
      others,
      weather: weatherStr
    }, null, 2)

    let lastError: Error | null = null
    let responseText = ''

    for (const modelName of MODELS) {
      try {
        console.log(`[AI Suggestions] Trying model: ${modelName}`)
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [PROMPT + '\n\nDADOS:\n' + payload]
        })
        responseText = (response.text || '').trim()
        console.log(`[AI Suggestions] Success with model: ${modelName}`)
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
          console.warn(`[AI Suggestions] Error on ${modelName}: ${msg}. Trying next...`)
          continue
        }
        throw error
      }
    }

    if (!responseText) {
      throw lastError || new Error('Todos os modelos de IA falharam na sugestão.')
    }

    const cleaned = responseText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim()

    const parsed = JSON.parse(cleaned)
    
    // Construct OutfitBySlots from IDs
    const outfit: OutfitBySlots = {}
    if (parsed.corpoId) outfit.corpo = userClothes.find(c => c.id === parsed.corpoId)
    if (parsed.calcaId) outfit.calça = userClothes.find(c => c.id === parsed.calcaId)
    if (parsed.peId) outfit.pé = userClothes.find(c => c.id === parsed.peId)

    if (!outfit.corpo && !outfit.calça && !outfit.pé) {
      return null
    }

    return {
      outfit,
      reason: parsed.reason || 'Combinação inteligente gerada por IA.'
    }
  } catch (error) {
    console.error('[AI Suggestion Error]', error)
    return null
  }
}
