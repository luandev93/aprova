import test from 'node:test';
import assert from 'node:assert/strict';
import { assignLetters, buildManifest, mulberry32, sequenceMetrics, validateTopicFile } from './build-medico-plantonista-exu-manifest.mjs';

const lessonText = 'Teoria do tópico. '.repeat(260);

function q(topic, i, extra = {}) {
  return {
    id: `${topic}-${String(i).padStart(3, '0')}`,
    format: 'padrao',
    difficulty: 'MEDIO',
    review_status: 'PENDENTE',
    statement: `Considerando a situação ${i} do tópico ${topic}, assinale a alternativa correta.`,
    correct: `Correta ${topic} ${i}`,
    distractors: [1, 2, 3, 4].map((d) => ({ body: `Distrator ${d} de ${topic} ${i}`, error_type: 'troca de conceito' })),
    explanation: `Explicação ${i}.`,
    reference: 'Referência de teste, versão 2026.',
    ...extra,
  };
}

function topicDoc(key, count) {
  return { topic_key: key, lesson: { title: `Aula ${key}`, content_markdown: lessonText }, questions: Array.from({ length: count }, (_, i) => q(key, i + 1)) };
}

const curriculum = {
  title: 'Curso Teste', course_slug: 'curso-teste', module_slug: 'curso-teste',
  subjects: [
    { key: 'aa', title: 'Disciplina A', position: 1, topics: [
      { key: 'aa-01', title: 'Tópico 1', position: 1 },
      { key: 'aa-02', title: 'Tópico 2', position: 2 },
      { key: 'aa-03', title: 'Tópico 3', position: 3 },
    ] },
    { key: 'bb', title: 'Disciplina B', position: 2, topics: [{ key: 'bb-01', title: 'Tópico B', position: 1 }] },
  ],
};
const docs = { 'aa-01': topicDoc('aa-01', 60), 'aa-02': topicDoc('aa-02', 60), 'bb-01': topicDoc('bb-01', 5) };
const load = (topic) => docs[topic.key] ?? null;

test('sequência de gabarito equilibrada e sem padrão', () => {
  for (const n of [5, 17, 110, 300, 480]) {
    const seq = assignLetters(n, mulberry32(n));
    const counts = [0, 1, 2, 3, 4].map((l) => seq.filter((x) => x === l).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `cotas desequilibradas para ${n}`);
    const m = sequenceMetrics(seq);
    assert.ok(m.streak <= 3);
    assert.equal(m.periodic, false);
    if (n >= 20) assert.ok(m.adjacent >= 0.14 && m.adjacent <= 0.26);
  }
});

test('manifesto v3 preserva a correta e é reproduzível', () => {
  const a = buildManifest(curriculum, load, { seed: 's1' });
  const b = buildManifest(curriculum, load, { seed: 's1' });
  assert.deepEqual(a.manifest, b.manifest);
  assert.deepEqual(a.missing, ['aa-03']);
  const subject = a.manifest.subjects[0];
  assert.equal(subject.topics.length, 3);
  assert.equal(subject.lessons.length, 2);
  for (const lesson of subject.lessons) {
    for (const question of lesson.questions) {
      assert.equal(question.options.length, 5);
      const correct = question.options.filter((o) => o.is_correct);
      assert.equal(correct.length, 1);
      assert.match(correct[0].body, /^Correta /);
      assert.deepEqual(question.options.map((o) => o.position), [1, 2, 3, 4, 5]);
      assert.match(question.explanation, /\n\nReferência: /);
      assert.equal(question.source.source_type, 'INEDITA_APROVA_VALIDADA');
    }
  }
  const letters = subject.lessons.flatMap((l) => l.questions).map((x) => x.options.findIndex((o) => o.is_correct));
  for (let l = 0; l < 5; l++) assert.equal(letters.filter((x) => x === l).length, 24);
  assert.equal(a.manifest.course.is_published, false);
});

test('semente diferente muda posições, não conteúdo', () => {
  const a = buildManifest(curriculum, load, { seed: 's1' }).manifest;
  const b = buildManifest(curriculum, load, { seed: 's2' }).manifest;
  const bodies = (m) => m.subjects.flatMap((s) => s.lessons.flatMap((l) => l.questions.map((x) => x.options.map((o) => o.body).sort().join('|'))));
  assert.deepEqual(bodies(a), bodies(b));
  assert.notDeepEqual(a, b);
});

test('require-complete falha com tópico faltando', () => {
  assert.throws(() => buildManifest(curriculum, load, { seed: 's1', requireComplete: true }), /aa-03/);
});

test('validação de autoria rejeita vícios estruturais', () => {
  const topic = { key: 'aa-01' };
  const bad = topicDoc('aa-01', 1);
  bad.questions = [
    q('aa-01', 1, { distractors: [{ body: 'x', error_type: 'y' }] }),
    q('aa-01', 2, { explanation: 'A alternativa C está correta.' }),
    q('aa-01', 3, { format: 'caso_clinico' }),
    q('aa-01', 4, { format: 'multi_item' }),
    q('aa-01', 5, { correct: 'Distrator 1 de aa-01 5' }),
    q('bb-01', 6),
  ];
  const errors = validateTopicFile(bad, topic, new Set()).join('\n');
  assert.match(errors, /4 distratores/);
  assert.match(errors, /cita letra/);
  assert.match(errors, /caso_clinico exige scenario/);
  assert.match(errors, /multi_item exige/);
  assert.match(errors, /alternativas repetidas/);
  assert.match(errors, /id deve começar/);
});

test('aula curta é rejeitada', () => {
  const doc = topicDoc('aa-01', 1);
  doc.lesson.content_markdown = 'curta';
  assert.match(validateTopicFile(doc, { key: 'aa-01' }, new Set()).join('\n'), /mínimo 4000/);
});

test('BLOQUEADA nunca entra e build final exige VALIDADA', () => {
  const doc = topicDoc('bb-01', 5);
  doc.questions[0].review_status = 'BLOQUEADA';
  const only = { ...curriculum, subjects: [curriculum.subjects[1]] };
  const { manifest, blocked } = buildManifest(only, () => doc, { seed: 's1' });
  const statements = manifest.subjects[0].lessons[0].questions.map((x) => x.statement);
  assert.equal(blocked, 1);
  assert.equal(statements.length, 4);
  assert.ok(!statements.includes(doc.questions[0].statement));
  assert.throws(() => buildManifest(only, () => doc, { seed: 's1', requireComplete: true }), /não validadas: bb-01-002/);
  for (const q of doc.questions) if (q.review_status !== 'BLOQUEADA') q.review_status = 'VALIDADA';
  assert.doesNotThrow(() => buildManifest(only, () => doc, { seed: 's1', requireComplete: true }));
});
