ALTER TABLE public.adocao_inscricao
  DROP CONSTRAINT adocao_inscricao_capacidade_check;

UPDATE public.adocao_inscricao
SET capacidade_calouros = NULL
WHERE papel = 'veterano'
  AND capacidade_calouros > 10;

ALTER TABLE public.adocao_inscricao
  ADD CONSTRAINT adocao_inscricao_capacidade_check
  CHECK (
    (papel = 'veterano'
      AND (capacidade_calouros IS NULL OR capacidade_calouros BETWEEN 1 AND 10))
    OR (papel = 'calouro' AND capacidade_calouros IS NULL)
  );
