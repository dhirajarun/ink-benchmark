export const COLLABORATION_URL = __ENV.NEXT_PUBLIC_INK_WS_URL;
export const BASE_API_URL = __ENV.NEXT_PUBLIC_INK_API_URL;
export const BASE_WS_URL = BASE_API_URL.replace(/^http/,'ws');
export const API_SECRET = __ENV.INK_API_SECRET;
export const BASE_WEB_URL = __ENV.NEXT_PUBLIC_WEB_BASE_URL
