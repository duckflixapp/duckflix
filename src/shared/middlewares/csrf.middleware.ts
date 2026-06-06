import { Elysia } from 'elysia';
import { timingSafeEqual } from 'node:crypto';
import { AppError } from '@shared/errors';

class CSRFError extends AppError {
    constructor(message = 'Invalid CSRF token') {
        super(message, { statusCode: 403 });
    }
}

export const csrfPlugin = new Elysia({ name: 'csrf' }).onBeforeHandle(({ request, cookie }) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return;

    const cookieToken = cookie.csrf_token?.value as string | undefined;
    const headerToken = request.headers.get('x-csrf-token');

    if (!cookieToken || !headerToken) throw new CSRFError('Missing CSRF token');

    const cookieBuf = Buffer.from(cookieToken);
    const headerBuf = Buffer.from(headerToken);
    if (cookieBuf.length !== headerBuf.length || !timingSafeEqual(cookieBuf, headerBuf)) throw new CSRFError();
});
