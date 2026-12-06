-- Dados de exemplo para DESENVOLVIMENTO. Idempotente: só insere se as tabelas estiverem vazias.

INSERT INTO "type" (name, description, "createdAt", "updatedAt")
SELECT v.name, v.description, now(), now()
FROM (VALUES
  ('Trabalho', 'Tarefas do trabalho'),
  ('Estudos',  'Disciplinas e leituras'),
  ('Pessoal',  'Assuntos do dia a dia')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM "type");

INSERT INTO task (title, description, "dueDate", "isCompleted", type_id, "createdAt", "updatedAt")
SELECT v.title, v.description, v."dueDate", v."isCompleted",
       (SELECT id FROM "type" WHERE name = v.type_name), now(), now()
FROM (VALUES
  ('Entregar relatório',    'Relatório mensal para a coordenação', now() - interval '2 days', false, 'Trabalho'),
  ('Preparar apresentação', 'Slides do projeto final',             now() + interval '3 days', false, 'Estudos'),
  ('Revisar anotações',     NULL,                                  NULL::timestamptz,         true,  'Estudos'),
  ('Marcar consulta',       'Ligar para a clínica',                now() + interval '7 days', false, 'Pessoal')
) AS v(title, description, "dueDate", "isCompleted", type_name)
WHERE NOT EXISTS (SELECT 1 FROM task);
