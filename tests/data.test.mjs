import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PROJECTS } from '../js/data.js';

test('flagships are the five chosen apps in order', () => {
  assert.deepEqual(PROJECTS.filter(p => p.tier === 'flagship').map(p => p.slug),
    ['huffaz-al-mutoon', 'jawahr', 'huffaz-al-quran', 'xeer', 'copa']);
});

test('hero shows exactly huffaz-al-mutoon, jawahr, xeer', () => {
  assert.deepEqual(PROJECTS.filter(p => p.hero).map(p => p.slug), ['huffaz-al-mutoon', 'jawahr', 'xeer']);
});

test('slugs unique, required fields present', () => {
  assert.equal(new Set(PROJECTS.map(p => p.slug)).size, PROJECTS.length);
  for (const p of PROJECTS) {
    assert.ok(p.name && p.tagline && Array.isArray(p.stack) && p.stack.length, p.slug);
    assert.ok(['flagship', 'index'].includes(p.tier), p.slug);
  }
});

test('store links are https store URLs', () => {
  for (const p of PROJECTS) {
    if (p.play) assert.match(p.play, /^https:\/\/play\.google\.com\//);
    if (p.appStore) assert.match(p.appStore, /^https:\/\/apps\.apple\.com\//);
  }
});

test('every shot of every project has its webp on disk', () => {
  for (const p of PROJECTS.filter(p => p.shots)) {
    p.shots.forEach((_, i) => assert.ok(existsSync(`assets/apps/${p.slug}-${i + 1}.webp`), `${p.slug}-${i + 1}`));
  }
});

test('shots are positive integer [width, height] pairs and slugs are URL-safe', () => {
  for (const p of PROJECTS) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    for (const size of p.shots ?? []) assert.ok(size.length === 2 && size.every(n => Number.isInteger(n) && n > 0), p.slug);
  }
});

test('every flagship has screenshots and built copy', () => {
  for (const p of PROJECTS.filter(p => p.tier === 'flagship')) assert.ok(p.shots?.length && p.built, p.slug);
});

test('the live-apps tile matches the data', () => {
  const live = PROJECTS.filter(p => p.play || p.appStore).length;
  assert.match(readFileSync('index.html', 'utf8'), new RegExp(`data-count="${live}">${live}<`));
});

test('apps without a store listing show their emulator-captured screens', () => {
  const captured = ['roquia', 'king-khalid-foundation-survey', 'badr-al-tamam-academy', 'quesna-hub', 'tayara', 'manqol', 'tuyingo-driver'];
  for (const slug of captured) assert.ok(PROJECTS.find(p => p.slug === slug).shots?.length, slug);
});
