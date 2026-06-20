import { Redis } from '@upstash/redis';

export interface User {
  username: string;
  apiKey: string;
}

// Initialize Upstash Redis client. Vercel automatically populates KV_REST_API_URL 
// and KV_REST_API_TOKEN when you attach an Upstash integration in the dashboard.
const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export const getUser = async (username: string): Promise<User | null> => {
  try {
    const user = await redis.get<User>(`user:${username}`);
    return user;
  } catch (error) {
    console.error('Error fetching user from KV:', error);
    return null;
  }
};

export const saveUser = async (username: string, apiKey: string): Promise<void> => {
  try {
    await redis.set(`user:${username}`, { username, apiKey });
  } catch (error) {
    console.error('Error saving user to KV:', error);
    throw new Error('Failed to save user');
  }
};
