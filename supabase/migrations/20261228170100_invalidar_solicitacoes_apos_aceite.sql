UPDATE public.adocao AS pending_request
SET
  status = 'adotado_por_outro'::public.status_adocao,
  atualizado_em = now()
WHERE pending_request.status = 'pendente'::public.status_adocao
  AND EXISTS (
    SELECT 1
    FROM public.adocao AS accepted_request
    WHERE accepted_request.calouro_id = pending_request.calouro_id
      AND accepted_request.id <> pending_request.id
      AND accepted_request.status = 'aceito'::public.status_adocao
  );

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
  request_calouro_id uuid;
  accepted_count bigint;
BEGIN
  IF p_request_id IS NULL
    OR p_request_id <= 0
    OR p_decision IS NULL
    OR p_decision NOT IN ('aceito', 'recusado')
  THEN
    RETURN 'invalid_input';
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
    RETURN 'invalid_veteran';
  END IF;

  IF p_decision = 'aceito' THEN
    SELECT calouro_id
    INTO request_calouro_id
    FROM public.adocao
    WHERE id = p_request_id
      AND veterano_id = p_veteran_id;

    IF NOT FOUND THEN
      RETURN 'not_found';
    END IF;

    PERFORM 1
    FROM public.perfil
    WHERE id = request_calouro_id
    FOR UPDATE;
  END IF;

  SELECT *
  INTO adoption_request
  FROM public.adocao
  WHERE id = p_request_id
    AND veterano_id = p_veteran_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  IF adoption_request.status IS DISTINCT FROM 'pendente'::public.status_adocao THEN
    IF adoption_request.status = 'adotado_por_outro'::public.status_adocao THEN
      RETURN 'adopted_by_other';
    END IF;

    RETURN 'already_decided';
  END IF;

  IF p_decision = 'aceito' THEN
    SELECT count(*)
    INTO accepted_count
    FROM public.adocao
    WHERE calouro_id = adoption_request.calouro_id
      AND status = 'aceito'::public.status_adocao;

    IF accepted_count > 0 THEN
      UPDATE public.adocao
      SET
        status = 'adotado_por_outro'::public.status_adocao,
        atualizado_em = now()
      WHERE calouro_id = adoption_request.calouro_id
        AND status = 'pendente'::public.status_adocao;

      RETURN 'adopted_by_other';
    END IF;

    IF veteran_registration.capacidade_calouros IS NOT NULL THEN
      SELECT count(*)
      INTO accepted_count
      FROM public.adocao
      WHERE veterano_id = p_veteran_id
        AND status = 'aceito'::public.status_adocao;

      IF accepted_count >= veteran_registration.capacidade_calouros THEN
        RETURN 'capacity_reached';
      END IF;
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
    RETURN 'already_decided';
  END IF;

  IF p_decision = 'aceito' THEN
    UPDATE public.adocao
    SET
      status = 'adotado_por_outro'::public.status_adocao,
      atualizado_em = now()
    WHERE calouro_id = adoption_request.calouro_id
      AND id <> p_request_id
      AND status = 'pendente'::public.status_adocao;
  END IF;

  RETURN 'updated';
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_adoption_request(uuid, bigint, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_adoption_request(uuid, bigint, text)
  TO service_role;
