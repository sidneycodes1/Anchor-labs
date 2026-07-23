import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // Simple connection test using the health endpoint
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      return NextResponse.json({ 
        status: 'error', 
        error: error.message 
      }, { status: 500 })
    }
    
    return NextResponse.json({ 
      status: 'ok', 
      message: 'Supabase connection successful',
      connected: true
    })
  } catch (error) {
    return NextResponse.json({ 
      status: 'error', 
      error: 'Connection failed' 
    }, { status: 500 })
  }
}
