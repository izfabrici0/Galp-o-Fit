import { NextResponse } from 'next/server'
import { suggestOutfit } from '@/services/ai/suggestions'

export async function POST(req: Request) {
  try {
    const { userClothes, othersSchedules, date, coords } = await req.json()
    
    if (!userClothes || !othersSchedules) {
      return NextResponse.json({ error: 'Missing data' }, { status: 400 })
    }

    const suggestion = await suggestOutfit(userClothes, othersSchedules, date, coords)

    return NextResponse.json({ suggestion })
  } catch (error) {
    console.error('Suggest API Route Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
