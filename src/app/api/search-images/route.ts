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

    // 1. Fetch main search page to extract VQD token (DuckDuckGo session token)
    const searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`
    const mainResponse = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    })

    if (!mainResponse.ok) {
      throw new Error(`Failed to fetch DDG main page: ${mainResponse.status}`)
    }

    const html = await mainResponse.text()
    const match = html.match(/vqd=([\d-]+)/)

    if (!match) {
      console.warn('VQD token not found in DDG html.')
      return NextResponse.json({ photos: [] })
    }

    const vqdToken = match[1]

    // 2. Fetch images using the VQD token
    const imagesUrl = `https://duckduckgo.com/i.js?q=${encodeURIComponent(
      query
    )}&o=json&vqd=${vqdToken}`
    const imagesResponse = await fetch(imagesUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'application/json',
        Referer: 'https://duckduckgo.com/',
      },
    })

    if (!imagesResponse.ok) {
      throw new Error(`Failed to fetch DDG images: ${imagesResponse.status}`)
    }

    const data = await imagesResponse.json()
    const results = data.results || []

    // Map the search results to our unified format
    const photos = results.slice(0, 16).map((item: any) => ({
      id: item.image_token || Math.random().toString(36).substring(7),
      url: item.image,
      thumb: item.thumbnail || item.image,
      alt: item.title || 'Peça de roupa',
      photographer: item.source || 'Web',
      profileUrl: item.url || 'https://duckduckgo.com',
    }))

    return NextResponse.json({ photos })
  } catch (error) {
    console.error('[Search Images API Error]', error)
    return NextResponse.json(
      { error: 'Falha ao buscar imagens na web. Tente novamente.' },
      { status: 500 }
    )
  }
}
