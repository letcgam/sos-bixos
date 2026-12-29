CREATE OR REPLACE FUNCTION public.resolve_adoption_request(
  p_veteran_id uuid,
  p_request_id bigint,
  p_decision text
)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  veteran_registration public.adocao_inscricao%ROWTYPE;
  adoption_request public.adocao%ROWTYPE;
  accepted_count bigint;
BEGIN
  IF p_request_id IS NULL
    OR p_request_id <= 0
    OR p_decision IS NULL
    OR p_decision NOT IN ('aceito', 'recusado')
  THEN
    RETURN 'entrada_invalida';
  END IF;

  SELECT *
  INTO veteran_registration
  FROM public.adocao_inscricao
  WHERE perfil_id = p_veteran_id
  FOR UPDATE;

  IF NOT FOUND
    OR veteran_registration.papel <> 'veterano'
    OR veteran_registration.ativo IS DISTINCT FROM true
  THEN
    RETURN 'veterano_invalido';
  END IF;

  SELECT *
  INTO adoption_request
  FROM public.adocao
  WHERE id = p_request_id
    AND veterano_id = p_veteran_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'nao_encontrado';
  END IF;

  IF adoption_request.status IS DISTINCT FROM 'pendente'::public.status_adocao THEN
    RETURN 'ja_decidido';
  END IF;

  IF p_decision = 'aceito' AND veteran_registration.capacidade_calouros IS NOT NULL THEN
    SELECT count(*)
    INTO accepted_count
    FROM public.adocao
    WHERE veterano_id = p_veteran_id
      AND status = 'aceito'::public.status_adocao;

    IF accepted_count >= veteran_registration.capacidade_calouros THEN
      RETURN 'capacidade_esgotada';
    END IF;
  END IF;

  UPDATE public.adocao
  SET
    status = p_decision::public.status_adocao,
    atualizado_em = now()
  WHERE id = p_request_id
    AND veterano_id = p_veteran_id
    AND status = 'pendente'::public.status_adocao;

  IF NOT FOUND THEN
    RETURN 'ja_decidido';
  END IF;

  RETURN 'atualizado';
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_adoption_request(uuid, bigint, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_adoption_request(uuid, bigint, text)
  TO service_role;
