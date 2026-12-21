-- Conteúdo editável sem perder o progresso dos alunos.
--
-- Até aqui a única forma de atualizar um curso era `content-import -replace`,
-- que apaga o curso e, em cascata, as tentativas dos alunos. Esta migração dá
-- a cada questão (e a cada tópico) uma chave estável vinda do manifesto, para
-- que `content-import -sync` atualize no lugar: questão editada mantém o mesmo
-- id, questão retirada é arquivada (is_active=false) e nada é apagado.

ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS external_key TEXT,
    ADD COLUMN IF NOT EXISTS answer_key_changed_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS questions_subject_external_key_idx
    ON questions (subject_id, external_key) WHERE external_key IS NOT NULL;

COMMENT ON COLUMN questions.external_key IS
    'Chave estável do manifesto (ex.: aprovado:portugues:09:12). Nunca muda ao editar, reordenar ou regenerar o conteúdo.';
COMMENT ON COLUMN questions.answer_key_changed_at IS
    'Quando o gabarito mudou pela última vez. Respostas anteriores continuam guardadas, mas a questão volta a aparecer em aberto no estudo.';

ALTER TABLE curriculum_topics
    ADD COLUMN IF NOT EXISTS external_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS curriculum_topics_subject_external_key_idx
    ON curriculum_topics (subject_id, external_key) WHERE external_key IS NOT NULL;

ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS teaching_method TEXT NOT NULL DEFAULT 'AULA_PRIMEIRO'
        CHECK (teaching_method IN ('AULA_PRIMEIRO', 'QUESTOES_PRIMEIRO'));

COMMENT ON COLUMN courses.teaching_method IS
    'QUESTOES_PRIMEIRO: método APROVADO (questões de provas anteriores com comentário primeiro; resumo da aula fica recolhido para consulta).';

CREATE TABLE IF NOT EXISTS question_answer_key_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL,
    question_id UUID NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    previous_correct_position INTEGER NOT NULL,
    new_correct_position INTEGER NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS question_answer_key_changes_question_idx
    ON question_answer_key_changes (question_id, changed_at DESC);
