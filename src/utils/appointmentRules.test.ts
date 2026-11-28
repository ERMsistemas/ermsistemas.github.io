import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAppointmentInput,
  makeSlotId,
  getAvailableSlotsForDate,
  generateConfirmationCode,
} from './appointmentRules';

test('Dirty Dozen schema invariants block malformed appointments', () => {
  assert.equal(validateAppointmentInput({
    nomeResponsavel: 'A',
    telefone: '91999999999',
    servico: 'Orientação Parental',
    data: '2026-12-01',
    hora: '09:00',
  }).valid, false);

  assert.equal(validateAppointmentInput({
    nomeResponsavel: 'Maria Silva',
    telefone: '123',
    servico: 'Orientação Parental',
    data: '2026-12-01',
    hora: '09:00',
  }).valid, false);

  assert.equal(validateAppointmentInput({
    nomeResponsavel: 'Maria Silva',
    telefone: '(91) 99999-8888',
    servico: 'Orientação Parental',
    data: '01/12/2026',
    hora: '09:00',
  }).valid, false);

  assert.equal(validateAppointmentInput({
    nomeResponsavel: 'Maria Silva',
    telefone: '(91) 99999-8888',
    servico: 'Orientação Parental',
    data: '2026-12-01',
    hora: '09:00',
  }).valid, true);
});

test('slot availability and confirmation code format are deterministic and safe', () => {
  const slotId = makeSlotId('2026-12-01', '14:00');
  assert.equal(slotId, '2026-12-01_14-00');

  const available = getAvailableSlotsForDate('2026-12-01', ['2026-12-01_09-00', '2026-12-01_14-00']);
  assert.deepEqual(available, ['10:30', '15:30', '17:00']);

  const code = generateConfirmationCode(123456);
  assert.match(code, /^LUD-[A-Z0-9]{6}$/);
});
