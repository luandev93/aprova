ALTER TABLE curriculum_topics
    ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'OFICIAL'
        CHECK (priority IN ('OFICIAL', 'COMPLEMENTAR'));

COMMENT ON COLUMN curriculum_topics.priority IS
    'OFICIAL = tópico expresso na matriz do edital, conta na cobertura oficial e no simulado ponderado. COMPLEMENTAR = conteúdo reutilizável fora do núcleo expresso do edital: fica disponível para estudo e prática por matéria, mas não ocupa vagas do simulado ponderado nem entra na cobertura oficial.';
