// src/app/api/auth/verify/route.js
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token')?.value;
        
        if (!token) {
            return NextResponse.json(
                { error: 'Not authenticated' },
                { status: 401 }
            );
        }
        
        const decoded = verifyToken(token);
        
        if (!decoded) {
            return NextResponse.json(
                { error: 'Invalid or expired token' },
                { status: 401 }
            );
        }
        
        return NextResponse.json({
            authenticated: true,
            user: {
                id: decoded.userId,
                email: decoded.email,
                name: decoded.name,
            }
        });
        
    } catch (error) {
        console.error('❌ Verify error:', error);
        return NextResponse.json(
            { error: 'Authentication failed' },
            { status: 401 }
        );
    }
}