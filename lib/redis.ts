import Redis from 'ioredis';

const globalForRedis = global as unknown as { redis: Redis };

export const redis =
    globalForRedis.redis ||
    new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        db: 0, // Using DB 0 as per default
    });

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;
