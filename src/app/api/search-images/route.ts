import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const query = searchParams.get('query')

    if (!query) {
      return NextResponse.json(
        { error: 'O parâmetro de busca "query" é obrigatório.' },
        { status: 400 }
      )
    }

    // 1. If Unsplash API key is configured, use it (recommended for Vercel/Production)
    const unsplashKey = process.env.UNSPLASH_ACCESS_KEY
    if (unsplashKey) {
      console.log('[Search Images] Using Unsplash API key')
      const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
        query
      )}&per_page=16`
      
      const unsplashResponse = await fetch(unsplashUrl, {
        headers: {
          Authorization: `Client-ID ${unsplashKey}`,
        },
      })

      if (unsplashResponse.ok) {
        const data = await unsplashResponse.json()
        const photos = (data.results || []).map((item: any) => ({
          id: item.id,
          url: item.urls.regular,
          thumb: item.urls.small,
          alt: item.alt_description || item.description || 'Imagem do Unsplash',
          photographer: item.user?.name || 'Unsplash',
          profileUrl: item.user?.links?.html || 'https://unsplash.com',
        }))
        return NextResponse.json({ photos, provider: 'unsplash' })
      } else {
        console.warn(`Unsplash API search failed with status: ${unsplashResponse.status}`)
      }
    }

    // 2. Fallback: DuckDuckGo Scraper (works well locally, might be blocked on Vercel)
    console.log('[Search Images] Falling back to DuckDuckGo scraper')
    const searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`
    const mainResponse = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    })

    if (!mainResponse.ok) {
      throw new Error(`Failed to fetch DDG main page: ${mainResponse.status}`)
    }

    const html = await mainResponse.text()
    const match = html.match(/vqd=([\d-]+)/)

    if (!match) {
      console.warn('VQD token not found in DDG html (possibly blocked by anti-bot).')
      return NextResponse.json({ 
        photos: [], 
        warning: 'Busca DuckDuckGo bloqueada pelo servidor. Configure a variável UNSPLASH_ACCESS_KEY no Vercel para buscas ilimitadas.' 
      })
    }

    const vqdToken = match[1]

    // 3. Fetch images using the VQD token
    const imagesUrl = `https://duckduckgo.com/i.js?q=${encodeURIComponent(
      query
    )}&o=json&vqd=${vqdToken}`
    
    const imagesResponse = await fetch(imagesUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        Accept: 'application/json',
        Referer: 'https://duckduckgo.com/',
      },
    })

    if (!imagesResponse.ok) {
      throw new Error(`Failed to fetch DDG images: ${imagesResponse.status}`)
    }

    const data = await imagesResponse.json()
    const results = data.results || []

    const photos = results.slice(0, 16).map((item: any) => ({
      id: item.image_token || Math.random().toString(36).substring(7),
      url: item.image,
      thumb: item.thumbnail || item.image,
      alt: item.title || 'Peça de roupa',
      photographer: item.source || 'Web',
      profileUrl: item.url || 'https://duckduckgo.com',
    }))

    return NextResponse.json({ photos, provider: 'duckduckgo' })
  } catch (error) {
    console.error('[Search Images API Error]', error)
    return NextResponse.json(
      { error: 'Falha ao buscar imagens na web. Configure a variável UNSPLASH_ACCESS_KEY no Vercel para correção definitiva.' },
      { status: 500 }
    )
  }
}
