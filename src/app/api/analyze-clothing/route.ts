import { NextRequest, NextResponse } from 'next/server'
import { createAnalyzer } from '@/services/ai'

/**
 * POST /api/analyze-clothing
 *
 * Receives a clothing image (as FormData with field "image")
 * and returns a structured AI analysis.
 *
 * The AI provider is abstracted via createAnalyzer() — swap providers
 * by editing src/services/ai/index.ts without touching this route.
 */
export async function POST(request: NextRequest) {
  try {
    let base64 = ''
    let mimeType = 'image/jpeg'

    const contentType = request.headers.get('content-type') || ''
    
    if (contentType.includes('application/json')) {
      const body = await request.json()
      const imageUrl = body.imageUrl

      if (!imageUrl) {
        return NextResponse.json(
          { error: 'Nenhuma URL de imagem fornecida. Envie o campo "imageUrl".' },
          { status: 400 }
        )
      }

      // Fetch image from Unsplash / external URL server-side
      const response = await fetch(imageUrl)
      if (!response.ok) {
        throw new Error(`Falha ao baixar imagem da URL: ${response.statusText}`)
      }

      const bytes = await response.arrayBuffer()
      base64 = Buffer.from(bytes).toString('base64')
      mimeType = response.headers.get('content-type') || 'image/jpeg'
    } else {
      // Handle standard file upload via FormData
      const formData = await request.formData()
      const imageFile = formData.get('image') as File | null

      if (!imageFile) {
        return NextResponse.json(
          { error: 'Nenhuma imagem enviada. Envie um campo "image".' },
          { status: 400 }
        )
      }

      const bytes = await imageFile.arrayBuffer()
      base64 = Buffer.from(bytes).toString('base64')
      mimeType = imageFile.type || 'image/jpeg'
    }

    // Run AI analysis
    const analyzer = createAnalyzer()
    const analysis = await analyzer.analyze(base64, mimeType)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error('[analyze-clothing] Error:', error)

    const message =
      error instanceof Error ? error.message : 'Erro interno na análise.'

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
