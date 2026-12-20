/**
 * Integration tests for the legacy user-login endpoints (server/routes/users.js),
 * using supertest against the real app.js + an in-memory Mongo (see
 * tests/helpers/testDb.js). aiQueue is mocked for the same reason as in
 * sessions.test.js: app.js unconditionally requires routes/ai.js at module
 * load, which would otherwise force a real Redis connection.
Test plan for all scenarios
1. Happy path — login → logout → cookie actually cleared

Login as "sudhir". DevTools → Application → Cookies → confirm refreshToken is set (httpOnly, so not visible to JS, but visible in the Cookies panel).
Click Logout. Confirm: UI reverts to AuthCard/login form, and the refreshToken cookie row disappears from DevTools.
2. Revocation actually works (the whole point of "stronger" logout)

This is the one case the UI alone can't show you, since the browser cookie is gone after logout. Use curl/Postman instead:
Login via the UI (or curl), copy the Set-Cookie: refreshToken=... value from the response.
Logout via the UI.
Replay the old cookie value manually: curl -X POST http://localhost:5000/api/v1/users/refresh -H "Cookie: refreshToken=<old value>" → expect 403, proving the bumped tokenVersion actually invalidated it (not just that the cookie got cleared client-side).
3. "Logout everywhere" side effect

Login as the same user in two separate browser profiles / incognito windows (two independent cookie jars, same account).
Logout from window A. In window B, wait for its access token to expire (1 min) and let it hit /refresh → expect 403 there too, since tokenVersion is per-user, not per-session.
4. Idempotency / no-crash edge cases

Call /logout with no refreshToken cookie at all (e.g. via curl, no Cookie header) → expect 200, not a crash.
Call /logout with a garbage/expired cookie value → expect 200 (caught by the inner try/catch, cookie still cleared).
Click Logout twice quickly in the UI → second call should just no-op cleanly (same as above).
5. Client resilience

In DevTools, block the request to /users/logout (Network tab → block request URL), then click Logout → the finally block should still clear local React state and return you to the login form, even though the server call failed.
6. Regression check

Confirm a normal, non-expired access token still works for /users/me and item CRUD right after logout (expected — we deliberately don't blacklist access tokens, they just die naturally within a minute). 

*/
jest.mock('../queues/aiQueue');

const request = require('supertest');
const app = require('../app');
const { connect, closeDatabase, clearDatabase } = require('./helpers/testDb');

beforeAll(async () => {
    await connect();
});

afterEach(async () => {
    await clearDatabase();
});

afterAll(async () => {
    await closeDatabase();
});

async function registerAndLogin(username = 'sudhir', password = 'secret123') {
    await request(app).post('/api/v1/users/register').send({ username, password });
    const res = await request(app).post('/api/v1/users/login').send({ username, password });
    const setCookie = res.headers['set-cookie'][0];
    const refreshCookie = setCookie.split(';')[0]; // "refreshToken=<value>"
    return { accessToken: res.body.accessToken, refreshCookie };
}

describe('POST /api/v1/users/login', () => {
    it('issues an access token and a refreshToken cookie', async () => {
        await request(app)
            .post('/api/v1/users/register')
            .send({ username: 'sudhir', password: 'secret123' });

        const res = await request(app)
            .post('/api/v1/users/login')
            .send({ username: 'sudhir', password: 'secret123' });

        expect(res.status).toBe(200);
        expect(typeof res.body.accessToken).toBe('string');
        expect(res.headers['set-cookie'][0]).toMatch(/^refreshToken=/);
    });

    it('rejects an invalid password', async () => {
        await request(app)
            .post('/api/v1/users/register')
            .send({ username: 'sudhir', password: 'secret123' });

        const res = await request(app)
            .post('/api/v1/users/login')
            .send({ username: 'sudhir', password: 'wrong' });

        expect(res.status).toBe(401);
    });
});

describe('POST /api/v1/users/refresh', () => {
    it('issues a new access token for a valid refresh cookie', async () => {
        const { refreshCookie } = await registerAndLogin();

        const res = await request(app).post('/api/v1/users/refresh').set('Cookie', refreshCookie);

        expect(res.status).toBe(200);
        expect(typeof res.body.accessToken).toBe('string');
    });

    it('rejects a request with no refresh cookie', async () => {
        const res = await request(app).post('/api/v1/users/refresh');
        expect(res.status).toBe(401);
    });

    it('rejects a malformed refresh cookie', async () => {
        const res = await request(app)
            .post('/api/v1/users/refresh')
            .set('Cookie', 'refreshToken=not-a-real-token');

        expect(res.status).toBe(403);
    });
});

describe('POST /api/v1/users/logout', () => {
    it('clears the refreshToken cookie', async () => {
        const { refreshCookie } = await registerAndLogin();

        const res = await request(app).post('/api/v1/users/logout').set('Cookie', refreshCookie);

        expect(res.status).toBe(200);
        const clearedCookie = res.headers['set-cookie'][0];
        expect(clearedCookie).toMatch(/^refreshToken=;/);
    });

    it('revokes the refresh token so it can no longer be used after logout', async () => {
        const { refreshCookie } = await registerAndLogin();

        await request(app).post('/api/v1/users/logout').set('Cookie', refreshCookie);

        // Replay the *old* cookie value directly (simulates an attacker who
        // captured it before logout, or a second tab that never got the
        // Set-Cookie clear) — must be rejected even though it hasn't expired.
        const res = await request(app).post('/api/v1/users/refresh').set('Cookie', refreshCookie);

        expect(res.status).toBe(403);
    });

    it('logs the user out everywhere: a second session is revoked too', async () => {
        const { refreshCookie: sessionA } = await registerAndLogin('sudhir', 'secret123');
        const loginB = await request(app)
            .post('/api/v1/users/login')
            .send({ username: 'sudhir', password: 'secret123' });
        const sessionB = loginB.headers['set-cookie'][0].split(';')[0];

        await request(app).post('/api/v1/users/logout').set('Cookie', sessionA);

        const res = await request(app).post('/api/v1/users/refresh').set('Cookie', sessionB);

        expect(res.status).toBe(403);
    });

    it('is idempotent with no cookie present', async () => {
        const res = await request(app).post('/api/v1/users/logout');
        expect(res.status).toBe(200);
    });

    it('does not crash on an already-invalid cookie', async () => {
        const res = await request(app)
            .post('/api/v1/users/logout')
            .set('Cookie', 'refreshToken=garbage');

        expect(res.status).toBe(200);
    });
});
