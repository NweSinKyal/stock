// src/app/api/auth/login/route.js
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { findUserByEmail } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function POST(request) {
    try {
        const body = await request.json();
        const { email, password } = body;
        
        console.log(' Login attempt for:', email);
        
        // Validate input
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }
        
        // Find user from database
        const user = await findUserByEmail(email);
        
        //  If user doesn't exist - return 404
        if (!user) {
            console.log(' User not found');
            return NextResponse.json(
                { error: 'The selected Email Address doesn\'t exist.' },
                { status: 404 } // 404 Not Found
            );
        }
        
        console.log(' User found, checking password...');
        
        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password);
        console.log(' Password match:', passwordMatch);
        
        //  If password is incorrect - return 401
        if (!passwordMatch) {
            console.log(' Password incorrect');
            return NextResponse.json(
                { error: 'Invalid password. Please try again.' },
                { status: 401 } // 401 Unauthorized
            );
        }
        
        console.log('Login successful!');
        
        // Create JWT token with 7 days expiration
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                name: user.name,
            },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        // Set cookie with 7 days expiration
        const cookieStore = await cookies();
        cookieStore.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        });
        
        console.log(' Cookie set with 7-day expiration');
        
        return NextResponse.json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            }
        }, { status: 200 });
        
    } catch (error) {
        console.error(' Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error. Please try again later.' },
            { status: 500 }
        );
    }
}