/**
 * WMO Weather Codes mapping to Portuguese descriptions.
 */
const WEATHER_CODES: Record<number, string> = {
  0: 'Céu limpo',
  1: 'Principalmente limpo',
  2: 'Parcialmente nublado',
  3: 'Encoberto',
  45: 'Nevoeiro',
  48: 'Nevoeiro com depósito de geada',
  51: 'Chuva miúda leve',
  53: 'Chuva miúda moderada',
  55: 'Chuva miúda densa',
  56: 'Chuva miúda congelante leve',
  57: 'Chuva miúda congelante densa',
  61: 'Chuva fraca',
  63: 'Chuva moderada',
  65: 'Chuva forte',
  66: 'Chuva congelante leve',
  67: 'Chuva congelante forte',
  71: 'Queda de neve leve',
  73: 'Queda de neve moderada',
  75: 'Queda de neve forte',
  77: 'Granizo de neve',
  80: 'Pancadas de chuva leve',
  81: 'Pancadas de chuva moderada',
  82: 'Pancadas de chuva forte',
  85: 'Pancadas de neve leve',
  86: 'Pancadas de neve forte',
  95: 'Trovoada leve ou moderada',
  96: 'Trovoada com granizo leve',
  99: 'Trovoada com granizo forte',
}

export interface WeatherData {
  tempMin: number
  tempMax: number
  condition: string
}

/**
 * Fetch weather forecast from Open-Meteo for given coordinates and target date.
 * Returns temperature range and condition description in Portuguese.
 */
export async function fetchDailyWeather(
  latitude: number,
  longitude: number,
  dateStr: string // Format: 'YYYY-MM-DD'
): Promise<WeatherData | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
    
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Open-Meteo returned status ${response.status}`)
    }

    const data = await response.json()
    const daily = data.daily

    if (!daily || !Array.isArray(daily.time)) {
      return null
    }

    // Find the index of the requested date in the forecast array
    let index = daily.time.indexOf(dateStr)

    // Fallback: If date not found in 7-day forecast, default to first day (today)
    if (index === -1) {
      index = 0
    }

    const tempMin = daily.temperature_2m_min[index]
    const tempMax = daily.temperature_2m_max[index]
    const code = daily.weather_code[index]
    const condition = WEATHER_CODES[code] || 'Condições instáveis'

    return {
      tempMin,
      tempMax,
      condition,
    }
  } catch (error) {
    console.error('[Weather Service Error]', error)
    return null
  }
}
