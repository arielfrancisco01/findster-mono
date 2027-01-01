import { describe, expect, it } from 'vitest';
import { emailError, eventDateError, nameError, phoneError, textError, todayLuanda } from '@/lib/validation';

describe('validação dos formulários', () => {
  it.each(['Ana', "Maria d'Almeida-Sá", 'Zé Lú', 'João P. Neto'])('aceita o nome %s', (name) => {
    expect(nameError(name)).toBe('');
  });

  it.each(['', 'Jo', '...', '+=,', 'Ana 123', '---abc'])('recusa o nome «%s»', (name) => {
    expect(nameError(name)).not.toBe('');
  });

  it('recusa texto só com símbolos', () => {
    expect(textError('.,+=')).not.toBe('');
    expect(textError('', { optional: true })).toBe('');
    expect(textError('Rua 1')).toBe('');
  });

  it('valida telefones e emails', () => {
    expect(phoneError('+244 923 000 000')).toBe('');
    expect(phoneError('222 000 000')).not.toBe('');
    expect(phoneError('222 000 000', { landline: true })).toBe('');
    expect(phoneError('12345')).not.toBe('');
    expect(emailError('a@b')).not.toBe('');
  });

  it('só aceita datas passadas ou de hoje', () => {
    expect(eventDateError(todayLuanda())).toBe('');
    expect(eventDateError('2999-01-01')).not.toBe('');
    expect(eventDateError('1800-01-01')).not.toBe('');
    expect(eventDateError('', { optional: true })).toBe('');
  });
});
