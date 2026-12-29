const { test } = require('node:test');
const assert = require('node:assert');

const {
    validateCreateGoal,
    validateUpdateGoal,
    checkGoalValidation
} = require('../validators/goalValidator');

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

    checkGoalValidation(req, res, () => {
        nextCalled = true;
    });

    return { statusCode, responseBody, nextCalled };
};


test('Accepts a valid goal', async () => {
    const req = {
        body: {
            name: 'Learn backend development',
            type: 'goal',
            targetTime: 30,
            priority: 'High'
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.nextCalled, true);
});

test('Rejects an empty goal name', async () => {
    const req = {
        body: {
            name: '',
            targetTime: 30
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects an invalid goal type', async () => {
    const req = {
        body: {
            name: 'Learn backend',
            type: 'invalid',
            targetTime: 30
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects a negative target time', async () => {
    const req = {
        body: {
            name: 'Learn backend',
            targetTime: -5
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects an invalid priority', async () => {
    const req = {
        body: {
            name: 'Learn backend',
            targetTime: 30,
            priority: 'Urgent'
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});



test('Rejects a missing target time when creating a goal', async () => {
    const req = {
        body: {
            name: 'Learn backend'
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects a string target time when creating a goal', async () => {
    const req = {
        body: {
            name: 'Learn backend',
            targetTime: '30'
        }
    };

    const result = await runValidation(validateCreateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Accepts a valid partial goal update', async () => {
    const req = {
        body: {
            priority: 'Low'
        }
    };

    const result = await runValidation(validateUpdateGoal, req);

    assert.strictEqual(result.nextCalled, true);
});

test('Rejects an empty name in goal update', async () => {
    const req = {
        body: {
            name: '   '
        }
    };

    const result = await runValidation(validateUpdateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});

test('Rejects a string target time in goal update', async () => {
    const req = {
        body: {
            targetTime: '30'
        }
    };

    const result = await runValidation(validateUpdateGoal, req);

    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.nextCalled, false);
});


