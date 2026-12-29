const test = require('node:test');
const assert = require('node:assert/strict');
const { generateOtp, hashOtp, matchesOtp, retrySeconds, OTP_TTL_MS, MAX_ATTEMPTS } = require('../utils/otp');

test('OTP generation uses six numeric digits', () => {
    for (let i = 0; i < 100; i++) assert.match(generateOtp(), /^\d{6}$/);
});
test('OTP hash is bound to its account, nonce and code', () => {
    const secret = 'unit-test-only-secret';
    const a = hashOtp(secret, 'user-a', 'nonce-a', '123456');
    assert.ok(matchesOtp(a, hashOtp(secret, 'user-a', 'nonce-a', '123456')));
    assert.ok(!matchesOtp(a, hashOtp(secret, 'user-a', 'nonce-a', '123457')));
    assert.ok(!matchesOtp(a, hashOtp(secret, 'user-b', 'nonce-a', '123456')));
    assert.ok(!matchesOtp(a, hashOtp(secret, 'user-a', 'nonce-b', '123456')));
    assert.ok(!matchesOtp(a, 'malformed'));
});
test('expiry, resend cooldown and attempt limits are correct', () => {
    assert.equal(OTP_TTL_MS, 300000);
    assert.equal(MAX_ATTEMPTS, 5);
    assert.equal(retrySeconds(new Date(1000), 1000), 60);
    assert.equal(retrySeconds(new Date(1000), 61000), 0);
});
