const test = require('node:test');
const assert = require('node:assert/strict');
const { recalculateDailyStats } = require('../utils/dailyStats');

function tasks(completed) {
    return {
        workout: { completed, minutes: completed ? 20 : 0, bonusMinutes: 0 },
        leetcode: { completed, problemsSolved: completed ? 1 : 0, bonusProblems: 0 },
        project: { completed, minutes: completed ? 30 : 0, bonusMinutes: 0 },
        study: { completed, minutes: completed ? 20 : 0, bonusMinutes: 0 },
        water: { completed, glasses: completed ? 8 : 0 }
    };
}

function record(date, completed) {
    return {
        date: new Date(date),
        tasks: tasks(completed),
        scores: { rawScore: completed ? 100 : 0, sevenDayAverage: 0 },
        streak: { current: 0, multiplier: 1 },
        xp: { earned: 0, total: 0, level: 1 },
        anime: { watched: 0, penaltyApplied: false }
    };
}

test('rebuilds streaks chronologically even when records arrive out of order', () => {
    const records = [
        record('2026-11-03', true),
        record('2026-11-01', true),
        record('2026-11-02', true)
    ];

    const totals = recalculateDailyStats(records, 2, new Date('2026-11-03'));
    const ordered = [...records].sort((a, b) => a.date - b.date);

    assert.deepEqual(ordered.map(item => item.streak.current), [1, 2, 3]);
    assert.equal(totals.currentStreak, 3);
    assert.equal(totals.bestStreak, 3);
    assert.equal(totals.animeEpisodesWatched, 2);
});

test('an edited historical day resets following streaks when the chain breaks', () => {
    const records = [
        record('2026-11-01', true),
        record('2026-11-02', false),
        record('2026-11-03', true)
    ];

    const totals = recalculateDailyStats(records, 0, new Date('2026-11-03'));
    assert.deepEqual(records.map(item => item.streak.current), [1, 0, 1]);
    assert.equal(totals.currentStreak, 1);
    assert.equal(totals.bestStreak, 1);
});

test('resetting a day removes its XP and episode contribution on rebuild', () => {
    const first = record('2026-11-01', true);
    const second = record('2026-11-02', true);
    const before = recalculateDailyStats([first, second]);
    assert.ok(before.totalXP > 0);
    assert.ok(before.animeEpisodesUnlocked > 0);

    second.tasks = tasks(false);
    second.scores.rawScore = 0;
    const after = recalculateDailyStats([first, second]);

    assert.ok(after.totalXP < before.totalXP);
    assert.ok(after.animeEpisodesUnlocked < before.animeEpisodesUnlocked);
    assert.equal(after.currentStreak, 0);
});

test('rebuilding repeatedly is idempotent and preserves watched episode count', () => {
    const records = [record('2026-11-01', true), record('2026-11-02', true)];
    const first = recalculateDailyStats(records, 1);
    const second = recalculateDailyStats(records, 1);

    assert.deepEqual(second, first);
});

test('current streak expires when the latest completed record is older than yesterday', () => {
    const records = [record('2026-11-01', true), record('2026-11-02', true)];
    const totals = recalculateDailyStats(records, 0, new Date('2026-11-04'));

    assert.equal(totals.currentStreak, 0);
    assert.equal(totals.bestStreak, 2);
});

test('an empty record today keeps the streak from yesterday active until the next day', () => {
    const today = record('2026-11-03', false);
    const records = [record('2026-11-01', true), record('2026-11-02', true), today];
    const totals = recalculateDailyStats(records, 0, new Date('2026-11-03'));

    assert.equal(totals.currentStreak, 2);
    assert.equal(today.streak.current, 0);
    assert.equal(recalculateDailyStats(records, 0, new Date('2026-11-04')).currentStreak, 0);
});

test('recalculation never makes watched episodes exceed unlocked episodes', () => {
    const records = [record('2026-11-01', false)];
    const totals = recalculateDailyStats(records, 3, new Date('2026-11-01'));

    assert.equal(totals.animeEpisodesWatched, 3);
    assert.equal(totals.animeEpisodesUnlocked, 3);
});

test('level milestone episode bonuses are awarded only once when levels are crossed', () => {
    const records = [];
    for (let day = 1; day <= 45; day++) {
        const date = new Date(2026, 0, day);
        const item = record(date, true);
        item.scores.rawScore = 100;
        item.scores.sevenDayAverage = 0;
        records.push(item);
    }

    const totals = recalculateDailyStats(records, 0, new Date(2026, 2, 1));

    // Base task rewards are separate; the milestone bonus is 0.5 at level 5
    // and 1 episode at level 10, not a bonus on every later day.
    const milestoneBonusTotal = records.reduce(
        (sum, item) => sum + (item.anime.bonusEpisodes - 0),
        0
    );
    assert.equal(milestoneBonusTotal, 1.5);
    assert.equal(totals.level, 10);
});
