import { NextResponse } from 'next/server';

// Preset API disabled; presets are stored locally in the browser.
export async function GET() {
  return NextResponse.json({ error: 'Presets are stored locally' }, { status: 410 });
}

export async function PATCH() {
  return NextResponse.json({ error: 'Presets are stored locally' }, { status: 410 });
}

export async function DELETE() {
  return NextResponse.json({ error: 'Presets are stored locally' }, { status: 410 });
}
