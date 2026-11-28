import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, DEFAULT_PROFILE, normalizeProfile, getBand, getDemoAir, buildPlan, guidedResponse } from '../shared/airkind.js';

test('AQI standards are not conflated', () => {
  assert.equal(getBand(328, 'India AQI').label, 'Very poor');
  assert.equal(getBand(328, 'US AQI').label, 'Hazardous');
  assert.equal(getBand(100, 'India AQI').label, 'Satisfactory');
  assert.equal(getBand(100, 'US AQI').label, 'Moderate');
  assert.equal(getBand(42, 'US AQI').label, 'Good');
});
test('trip saving is one-way and explicitly illustrative', () => {
  const plan = buildPlan(DEFAULT_PROFILE, getDemoAir(), CITIES[0]);
  assert.equal(plan[0].co2, 1.3);
  assert.match(plan[0].note, /one-way/);
  assert.match(plan[0].note, /planning assumptions/);
  assert.equal(plan.filter(t => t.co2 > 0).length, 1);
});
test('an existing low-emission routine is not credited with fictitious savings', () => {
  for (const commute of ['remote', 'transit', 'walk']) {
    const plan = buildPlan({ ...DEFAULT_PROFILE, commute }, getDemoAir(), CITIES[0]);
    assert.equal(plan[0].co2, 0);
  }
});
test('high pollution plan does not promote strenuous outdoor cycling', () => {
  const plan = buildPlan(DEFAULT_PROFILE, getDemoAir(), CITIES[0]);
  assert.match(plan[0].steps.join(' '), /Do not replace the trip with strenuous outdoor cycling/);
});
test('profile normalization clamps values and strips unrecognized fields', () => {
  const p = normalizeProfile({ distance: 400, cityId: 'unknown', name: ' A ', secret: 'never retain this' });
  assert.equal(p.distance, 60);
  assert.equal(p.cityId, 'delhi');
  assert.equal(p.name, 'A');
  assert.equal(p.secret, undefined);
});
test('urgent symptoms get emergency escalation rather than generic tips', () => {
  const reply = guidedResponse('I have chest pain and cannot breathe', DEFAULT_PROFILE, getDemoAir(), CITIES[0]);
  assert.match(reply.text, /urgent medical help/);
  assert.match(reply.text, /112/);
  assert.doesNotMatch(reply.text, /Planning estimate/);
});
test('urgent variants also escalate without waiting for a model', () => {
  for (const question of ['My child has severe trouble breathing', 'Someone fainted', 'They are unconscious', 'I am having difficulty breathing']) {
    assert.match(guidedResponse(question, DEFAULT_PROFILE, getDemoAir(), CITIES[0]).text, /urgent medical help/);
  }
});
test('AQI answers explicitly disclose demo data', () => {
  const reply = guidedResponse('What does the AQI mean?', DEFAULT_PROFILE, getDemoAir(), CITIES[0]);
  assert.match(reply.text, /not a live reading or forecast/);
  assert.match(reply.text, /different categories/);
});
test('indoor advice keeps ventilation and carbon-monoxide caveats', () => {
  const reply = guidedResponse('How do I clean my bedroom air?', DEFAULT_PROFILE, getDemoAir(), CITIES[0]);
  assert.match(reply.text, /ventilation remain safe/);
  assert.match(reply.text, /carbon monoxide/);
  assert.match(reply.text, /no-cost/);
});
