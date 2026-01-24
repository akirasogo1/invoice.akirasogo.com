import { NextResponse } from 'next/server';

// Auth is disabled; presets are stored locally.
export async function GET() {
  return NextResponse.json({ error: 'Auth disabled' }, { status: 410 });
}

export async function POST() {
  return NextResponse.json({ error: 'Auth disabled' }, { status: 410 });
}
