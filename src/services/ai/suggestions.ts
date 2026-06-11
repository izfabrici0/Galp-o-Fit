import { GoogleGenerativeAI } from '@google/generative-ai'
import type { Clothing, OutfitBySlots, ScheduleWithDetails } from '@/types'
import { fetchDailyWeather } from '@/services/weather'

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
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  if (!apiKey || userClothes.length === 0) return null

  try {
    const ai = new GoogleGenerativeAI(apiKey)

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

    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const response = await model.generateContent([
      PROMPT + '\n\nDADOS:\n' + payload
    ])

    const text = response.response.text().trim()
    const cleaned = text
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
