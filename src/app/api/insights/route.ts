import { NextResponse } from 'next/server'
import { generateDateInsights } from '@/services/ai/insights'

export async function POST(req: Request) {
  try {
    const { date, schedules } = await req.json()
    
    if (!date || !schedules) {
      return NextResponse.json({ error: 'Missing date or schedules' }, { status: 400 })
    }

    const insights = await generateDateInsights(date, schedules)

    return NextResponse.json({ insights })
  } catch (error) {
    console.error('Insights API Route Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
