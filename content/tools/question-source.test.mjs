import test from 'node:test';
import assert from 'node:assert/strict';
import { questionSource } from './question-source.mjs';

const official = { source_type: 'OFICIAL_IGEDUC', board: 'IGEDUC', exam_title: 'Prova de teste', organization: 'Fixture', role: 'ACS', exam_year: 2026, question_ref: 'FIXTURE', source_url: 'https://example.org/prova', definitive_answer: 'A', notes: 'Fixture sintética; não é evidência de prova.' };
test('preserva todos os campos sem mutar a origem', () => {
  const source = Object.freeze({ ...official });
  assert.deepEqual(questionSource({ source_type: source.source_type, source }), source);
});
test('aceita outra banca com metadados completos', () => {
  const source = { ...official, source_type: 'OFICIAL_OUTRA_BANCA', board: 'BANCA_FIXTURE' };
  assert.deepEqual(questionSource({ source }), source);
});
test('referência temática não promove questão autoral', () => {
  assert.deepEqual(questionSource({ source_type: 'INEDITA_APROVA_VALIDADA', official_igeduc_evidence: ['FIXTURE'] }), { source_type: 'INEDITA_APROVA_VALIDADA' });
});
test('rejeita tipos conflitantes e desconhecidos', () => {
  assert.throws(() => questionSource({ source_type: 'INEDITA_APROVA_VALIDADA', source: official }), /conflitante/);
  assert.throws(() => questionSource({ source_type: 'INVENTADO' }), /inválido/);
});
test('rejeita oficial com referência incompleta', () => {
  for (const key of ['board', 'exam_title', 'organization', 'question_ref', 'source_url', 'exam_year']) {
    const source = { ...official }; delete source[key];
    assert.throws(() => questionSource({ source }), new RegExp(key));
  }
});
test('rejeita banca, URL e campos incompatíveis', () => {
  assert.throws(() => questionSource({ source: { ...official, board: 'OUTRA' } }), /banca/);
  assert.throws(() => questionSource({ source: { ...official, source_url: 'javascript:alert(1)' } }), /HTTP/);
  assert.throws(() => questionSource({ source: { ...official, year: 2026 } }), /desconhecido/);
});
