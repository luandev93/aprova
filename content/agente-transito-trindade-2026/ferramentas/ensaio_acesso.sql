-- Checagem de acesso em banco ISOLADO, com as mesmas condições das consultas da API
-- Checagem de acesso em banco ISOLADO no schema do release vivo (user_modules é uma VIEW sobre user_module_access; concede-se em user_module_access).
-- Tudo dentro de uma transação desfeita ao final: o curso permanece despublicado.
\set ON_ERROR_STOP on
\pset format unaligned
\pset tuples_only on
\pset fieldsep '|'
BEGIN;
INSERT INTO users (firebase_uid, email, display_name) VALUES ('ensaio-aluno', 'ensaio-aluno@example.invalid', 'Aluno de ensaio');
CREATE TEMP VIEW visivel AS
  SELECT c.id FROM courses c
  JOIN modules m ON m.id = c.module_id AND m.is_active = true
  JOIN user_modules um ON um.module_id = m.id
  JOIN users u ON u.id = um.user_id AND u.firebase_uid = 'ensaio-aluno'
  WHERE c.is_published = true AND c.slug = 'agente-transito-trindade-pe-2026';
SELECT '1_sem_liberacao_e_despublicado', count(*) FROM visivel;
INSERT INTO user_module_access (user_id, module_id)
  SELECT u.id, m.id FROM users u, modules m WHERE u.firebase_uid = 'ensaio-aluno' AND m.slug = 'agente-transito';
SELECT '2_modulo_liberado_curso_despublicado', count(*) FROM visivel;
UPDATE courses SET is_published = true WHERE slug = 'agente-transito-trindade-pe-2026';
SELECT '3_modulo_liberado_curso_publicado', count(*) FROM visivel;
SELECT '4_aulas_visiveis', count(DISTINCT l.id) FROM visivel v JOIN subjects s ON s.course_id = v.id JOIN lessons l ON l.subject_id = s.id;
SELECT '5_questoes_de_carrossel_com_gabarito_e_comentario', count(DISTINCT q.id)
  FROM visivel v JOIN subjects s ON s.course_id = v.id JOIN lessons l ON l.subject_id = s.id
  JOIN lesson_questions lq ON lq.lesson_id = l.id
  JOIN questions q ON q.id = lq.question_id AND q.is_active = true
  JOIN question_options qo ON qo.question_id = q.id AND qo.is_correct = true
  WHERE btrim(q.explanation) <> '';
SELECT '6_questoes_por_disciplina_para_simulado', s.title, count(*) FROM visivel v JOIN subjects s ON s.course_id = v.id JOIN questions q ON q.subject_id = s.id AND q.is_active = true GROUP BY s.title, s.position ORDER BY s.position;
DELETE FROM user_module_access WHERE user_id = (SELECT id FROM users WHERE firebase_uid = 'ensaio-aluno');
SELECT '7_modulo_revogado_curso_publicado', count(*) FROM visivel;
ROLLBACK;
SELECT '8_is_published_apos_rollback', is_published FROM courses WHERE slug = 'agente-transito-trindade-pe-2026';
SELECT '9_usuario_de_ensaio_remanescente', count(*) FROM users WHERE firebase_uid = 'ensaio-aluno';
