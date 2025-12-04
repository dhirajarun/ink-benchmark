export const COLLABORATION_URL = process.env.NEXT_PUBLIC_INK_WS_URL;
export const BASE_API_URL = process.env.NEXT_PUBLIC_INK_API_URL;
export const BASE_WS_URL = BASE_API_URL.replace(/^http/,'ws');
export const API_SECRET = process.env.INK_API_SECRET;
export const BASE_WEB_URL = process.env.NEXT_PUBLIC_WEB_BASE_URL
