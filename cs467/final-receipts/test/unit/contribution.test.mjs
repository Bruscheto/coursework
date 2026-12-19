import { expect, test } from 'vitest';
import { Contribution } from '../../db.mjs';
import { demoTaskIds, demoTeamId, demoUserId } from '../../demo.mjs';

function contribution(changes = {}) {
  return new Contribution({
    team: demoTeamId, task: demoTaskIds[0], author: demoUserId,
    summary: 'Drafted the report', proofUrl: 'https://example.org/report', hours: 0,
    ...changes
  });
}

test('a web proof link and zero hours are valid', () => {
  expect(contribution().validateSync()).toBeUndefined();
});

test('a whitespace-only summary is rejected', () => {
  expect(contribution({ summary: '   ' }).validateSync().errors).toHaveProperty('summary');
});

test('a file URL cannot be used as proof', () => {
  expect(contribution({ proofUrl: 'file:///report' }).validateSync().errors).toHaveProperty('proofUrl');
});

test('hours cannot be negative', () => {
  expect(contribution({ hours: -1 }).validateSync().errors).toHaveProperty('hours');
});
