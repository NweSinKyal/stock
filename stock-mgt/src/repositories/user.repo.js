// src/repositories/user.repo.js
import { executeQuery } from '@/lib/db';

export async function findUserByEmail(email) {
    console.log(' Searching for user with email:', email);
    
    try {
        
        const query = 'SELECT * FROM users WHERE email = ? AND status = 1';
        const users = await executeQuery(query, [email]);
        
        console.log(' Query result:', users);
        
        if (!users || users.length === 0) {
            console.log(' User not found');
            return null;
        }
        
        console.log(' User found:', users[0]);
        return users[0];
    } catch (error) {
        console.error(' Database error:', error);
        throw error;
    }
}