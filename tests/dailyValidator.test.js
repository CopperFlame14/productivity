const { test } = require('node:test');
const assert = require('node:assert');
const {
    validateDailyRecord,
    checkValidation,
    validateHistoryQuery
} = require('../validators/dailyValidator');

const runValidation = async (middleware, req) => {
    for (const validator of middleware) {
        await validator(req, {}, () => {});
    }

    let statusCode;
    let responseBody;
    let nextCalled = false;

    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json(data) {
            responseBody = data;
            return this;
        }
    };

    checkValidation(req, res, () => {
        nextCalled = true;
    });

    return { statusCode, responseBody, nextCalled };
};

test('Rejects a daily record when tasks is null', async () => {
    const req = {
        body: {
            tasks: null
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
    assert.ok(result.responseBody.errors.length > 0);
});

test('Accepts a valid daily record', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: true, minutes: 30, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            }
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.nextCalled, true);
    assert.strictEqual(result.statusCode, undefined);
    assert.strictEqual(result.responseBody, undefined);
});

test('Rejects negative workout minutes', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: true, minutes: -10, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            }
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
    assert.ok(result.responseBody.errors.length > 0);
});

test('Rejects NaN as workout minutes', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: true, minutes: NaN, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            }
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects Infinity as workout minutes', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: true, minutes: Infinity, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            }
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects a string instead of a boolean', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: 'true', minutes: 30, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            }
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects an invalid date', async () => {
    const req = {
        body: {
            tasks: {
                workout: { completed: true, minutes: 30, bonusMinutes: 0 },
                leetcode: { completed: true, problemsSolved: 2, bonusProblems: 0 },
                project: { completed: false, minutes: 0, bonusMinutes: 0 },
                study: { completed: true, minutes: 60, bonusMinutes: 0 },
                water: { completed: true, glasses: 8 }
            },
            date: 'not-a-date'
        }
    };

    const result = await runValidation(validateDailyRecord, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});



// history Query
test('Accepts a valid history days value', async () => {
    const req = { query: { days: '30' } };

    const result = await runValidation(validateHistoryQuery, req);

    assert.strictEqual(result.nextCalled, true);
});

test('Accepts an omitted history days value', async () => {
    const req = { query: {} };

    const result = await runValidation(validateHistoryQuery, req);

    assert.strictEqual(result.nextCalled, true);
});

test('Rejects days greater than 365', async () => {
    const req = { query: { days: '366' } };

    const result = await runValidation(validateHistoryQuery, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects non-integer history days', async () => {
    const req = { query: { days: '2.5' } };

    const result = await runValidation(validateHistoryQuery, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});