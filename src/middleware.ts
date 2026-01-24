import { NextResponse } from 'next/server';

// Auth middleware disabled; presets are local only.
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
