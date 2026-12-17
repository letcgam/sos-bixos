CREATE TABLE public.adocao_inscricao (
  perfil_id uuid NOT NULL,
  papel text NOT NULL,
  unidade_id bigint NOT NULL,
  curso_id bigint NOT NULL,
  turno text NOT NULL,
  interesses text[] NOT NULL DEFAULT '{}',
  outros_interesses text,
  resumo text NOT NULL DEFAULT '',
  capacidade_calouros integer,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamp with time zone NOT NULL DEFAULT now(),
  atualizado_em timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT adocao_inscricao_pkey PRIMARY KEY (perfil_id),
  CONSTRAINT adocao_inscricao_perfil_id_fkey
    FOREIGN KEY (perfil_id) REFERENCES public.perfil(id) ON DELETE CASCADE,
  CONSTRAINT adocao_inscricao_unidade_id_fkey
    FOREIGN KEY (unidade_id) REFERENCES public.unidade(id) ON DELETE RESTRICT,
  CONSTRAINT adocao_inscricao_curso_id_fkey
    FOREIGN KEY (curso_id) REFERENCES public.curso(id) ON DELETE RESTRICT,
  CONSTRAINT adocao_inscricao_papel_check
    CHECK (papel IN ('calouro', 'veterano')),
  CONSTRAINT adocao_inscricao_turno_check
    CHECK (turno IN ('matutino', 'vespertino', 'noturno', 'integral', 'sem_preferencia')),
  CONSTRAINT adocao_inscricao_capacidade_check
    CHECK (
      (papel = 'veterano' AND capacidade_calouros IS NOT NULL AND capacidade_calouros > 0)
      OR (papel = 'calouro' AND capacidade_calouros IS NULL)
    ),
  CONSTRAINT adocao_inscricao_resumo_length_check
    CHECK (char_length(resumo) <= 500),
  CONSTRAINT adocao_inscricao_outros_interesses_length_check
    CHECK (outros_interesses IS NULL OR char_length(outros_interesses) <= 300)
);

ALTER TABLE public.adocao_inscricao ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.adocao_inscricao FROM anon, authenticated;
GRANT ALL ON TABLE public.adocao_inscricao TO service_role;

CREATE INDEX adocao_inscricao_veteranos_sugestoes_idx
  ON public.adocao_inscricao (curso_id, unidade_id)
  WHERE papel = 'veterano' AND ativo = true;

COMMENT ON TABLE public.adocao_inscricao IS
  'Inscrições individuais no programa Adote um Bixo; os pareamentos ficam na tabela adocao.';
