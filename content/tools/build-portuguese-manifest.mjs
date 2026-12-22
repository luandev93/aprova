import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const stagingDirectory = join(repositoryRoot, "content/staging");
const outputPath = join(repositoryRoot, "content/generated/acs-trindade-pe-2026-portugues.schema-v3.json");

const filenames = (await readdir(stagingDirectory))
  .filter((name) => /^portugues-\d{2}-.+\.json$/.test(name))
  .sort();

if (filenames.length !== 14) {
  throw new Error(`Esperados 14 tópicos de Português; encontrados ${filenames.length}.`);
}

const documents = await Promise.all(
  filenames.map(async (filename) => JSON.parse(await readFile(join(stagingDirectory, filename), "utf8"))),
);

documents.sort((left, right) => left.curriculum.position - right.curriculum.position);

const topicKey = (document) =>
  `portugues-${String(document.curriculum.position).padStart(2, "0")}`;

const titleToKey = new Map(
  documents.map((document) => [
    document.curriculum.topic.toLocaleLowerCase("pt-BR"),
    topicKey(document),
  ]),
);

function validateQuestion(question, filename) {
  if (!question.id || !question.statement || !question.explanation) {
    throw new Error(`${filename}: questão incompleta.`);
  }
  if (question.options?.length !== 5) {
    throw new Error(`${filename}/${question.id}: são obrigatórias cinco alternativas.`);
  }
  if (question.options.filter((option) => option.is_correct).length !== 1) {
    throw new Error(`${filename}/${question.id}: deve existir exatamente um gabarito.`);
  }
  const positions = new Set(question.options.map((option) => option.position));
  if (positions.size !== 5 || [...positions].some((position) => position < 1 || position > 5)) {
    throw new Error(`${filename}/${question.id}: posições devem cobrir 1–5 sem repetição.`);
  }
  if (!["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty)) {
    throw new Error(`${filename}/${question.id}: dificuldade inválida.`);
  }
}

const seenQuestionIds = new Set();
const topics = documents.map((document) => ({
  key: topicKey(document),
  title: document.curriculum.topic,
  position: document.curriculum.position,
}));

const lessons = documents.map((document, documentIndex) => {
  const filename = filenames[documentIndex];
  const mainTopicKey = topicKey(document);

  const questions = document.lesson.questions.map((question) => {
    validateQuestion(question, filename);
    if (seenQuestionIds.has(question.id)) {
      throw new Error(`ID de questão duplicado: ${question.id}.`);
    }
    seenQuestionIds.add(question.id);

    const relatedTopicKeys = [mainTopicKey];
    for (const tag of question.topic_tags ?? []) {
      const related = titleToKey.get(tag.toLocaleLowerCase("pt-BR"));
      if (related && !relatedTopicKeys.includes(related)) relatedTopicKeys.push(related);
    }

    return {
      statement: question.statement,
      explanation: question.explanation,
      options: question.options,
      source: {
        source_type: question.source_type,
        board: "APROVA",
        exam_title: document.lesson.title,
        organization: "APROVA",
        role: "Agente Comunitário de Saúde",
        question_ref: question.id,
        notes: "Questão autoral APROVA validada editorialmente para o tópico do edital.",
      },
      difficulty: question.difficulty,
      review_status: "VALIDADA",
      topic_keys: relatedTopicKeys,
    };
  });

  return {
    title: document.lesson.title,
    position: document.curriculum.position,
    content_markdown: document.lesson.content_markdown,
    topic_keys: [mainTopicKey],
    questions,
  };
});

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação ACS",
    slug: "acs-trindade-pe-2026",
    description:
      "Questões de provas anteriores de várias bancas, com comentário em formato de aula: Português, Informática, Conhecimentos Profissionais de ACS e Saúde Pública.",
    is_published: false,
  },
  subjects: [{ title: "Língua Portuguesa", position: 1, topics, lessons }],
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(
  `Manifesto gerado: ${topics.length} tópicos, ${lessons.length} aulas e ${seenQuestionIds.size} questões.`,
);
