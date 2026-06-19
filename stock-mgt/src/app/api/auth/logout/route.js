// src/app/api/auth/logout/route.js
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
    try {
        const cookieStore = await cookies();
        
        // Delete the auth token cookie
        cookieStore.delete('auth-token');
        
        console.log('✅ Logout successful, cookie cleared');
        
        return NextResponse.json({
            success: true,
            message: 'Logged out successfully'
        }, { status: 200 });
        
    } catch (error) {
        console.error('❌ Logout error:', error);
        return NextResponse.json(
            { error: 'Logout failed' },
            { status: 500 }
        );
    }
}