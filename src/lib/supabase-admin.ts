import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { isStaffRole, type ProfileFunction, type StaffRole } from '@/lib/profile-role';
import {
    ADOPTION_CAPACITY_LIMIT,
    ADOPTION_INTERESTS,
    ADOPTION_SHIFTS,
    isAdoptionRole,
    isAdoptionShift,
    type AdoptionRole,
    type AdoptionShift,
} from '@/lib/adocao';
import {
    isHttpUrl,
    isSocialPlatform,
    type UnidadeSocialChannel,
    type WhatsAppChannelType,
} from '@/lib/unidade-social';

// User / Perfil

export type ActiveAuthUser = {
    id: string;
    email: string;
    name: string;
    funcao: StaffRole;
    createdAt: string;
    lastSignInAt: string | null;
};

export type StaffProfileSummary = {
    nome: string | null;
    fotoPerfilUrl: string | null;
    funcao: ProfileFunction | null;
    unidade: {
        id: number | null;
        nome: string | null;
        cidade: string | null;
        estado: string | null;
        endereco: string | null;
        logo_url: string | null;
        instituicao: {
            id: number | null;
            nome: string | null;
            sigla: string | null;
            logo_url: string | null;
        } | null;
    } | null;
    instituicao: {
        id: number | null;
        nome: string | null;
        sigla: string | null;
        logo_url: string | null;
    } | null;
};

export type StaffProfileEditorData = {
    nome: string;
    sobrenome: string;
    ra: string;
    fotoPerfilUrl: string | null;
    temFotoPerfil: boolean;
    fotoPerfilError: string | null;
    unidadeId: number;
    cursoId: number;
    anoIngresso: number;
    semestreIngresso: number | null;
    unidades: { id: number; nome: string }[];
    cursos: { id: number; unidadeId: number; nome: string }[];
};

export type StaffProfileUpdate = {
    nome: string;
    sobrenome: string | null;
    ra: string | null;
    fotoPerfilUrl?: string | null;
    unidadeId: number;
    cursoId: number;
    anoIngresso: number;
    semestreIngresso: number | null;
};

export type StudentSignupOptions = {
    instituicoes: { id: number; nome: string }[];
    unidades: { id: number; instituicaoId: number; nome: string }[];
    cursos: { id: number; unidadeId: number; nome: string }[];
};

export type AdoptionRegistration = {
    papel: AdoptionRole;
    unidadeId: number;
    cursoId: number;
    turno: AdoptionShift;
    interesses: string[];
    outrosInteresses: string;
    resumo: string;
    capacidadeCalouros: number | null;
    ativo: boolean;
};

export type AdoptionRegistrationInput = Omit<AdoptionRegistration, 'ativo'> & {
    instituicaoId: number;
};

export type AvailableVeteran = {
    perfilId: string;
    nome: string;
    unidade: string;
    curso: string;
    turno: AdoptionShift;
    turnoLabel: string;
    interesses: string[];
    interessesEmComum: string[];
    outrosInteresses: string;
    resumo: string;
    vagasRestantes: number | null;
    statusSolicitacao: 'pendente' | 'aceito' | 'adotado_por_outro' | null;
};

export type ReceivedAdoptionRequest = {
    id: number;
    calouroNome: string;
    mensagem: string | null;
    status: typeof ADOPTION_REQUEST_STATUSES[number];
    criadoEm: string;
};

export type ReceivedAdoptionRequestDetails = ReceivedAdoptionRequest & {
    calouro: {
        sobrenome: string | null;
        curso: string;
        unidade: string;
        turnoLabel: string;
        interesses: string[];
        resumo: string;
    };
};

export type AdoptionRequestDecision = Extract<
    ReceivedAdoptionRequest['status'],
    'aceito' | 'recusado'
>;

const ADOPTION_REQUEST_STATUSES = [
    'pendente',
    'aceito',
    'recusado',
    'finalizado',
    'adotado_por_outro',
] as const;

type RelatedRecords<T> = T | T[] | null;

type VeteranRegistrationRecord = {
    perfil_id: unknown;
    unidade_id: unknown;
    curso_id: unknown;
    turno: unknown;
    interesses: unknown;
    outros_interesses: unknown;
    resumo: unknown;
    capacidade_calouros: unknown;
    perfil: RelatedRecords<{ nome: unknown }>;
    unidade: RelatedRecords<{ nome: unknown }>;
    curso: RelatedRecords<{ nome: unknown }>;
};

type ReceivedAdoptionRequestRecord = {
    id: unknown;
    criado_em: unknown;
    mensagem_solicitacao: unknown;
    status: unknown;
    calouro: RelatedRecords<{ nome: unknown }>;
};

type AdoptionRequestRegistrationRecord = {
    papel: unknown;
    turno: unknown;
    interesses: unknown;
    resumo: unknown;
    perfil: RelatedRecords<{ nome: unknown; sobrenome: unknown }>;
    unidade: RelatedRecords<{ nome: unknown }>;
    curso: RelatedRecords<{ nome: unknown }>;
};

// 1. Array constante com todos os valores permitidos
export const PROFILE_TYPES = ['aluno', 'moderador', 'administrador'] as const;

// 2. Extrai o tipo automaticamente a partir do array ('aluno' | 'moderador' | 'administrador')
export type ProfileTypes = typeof PROFILE_TYPES[number];

// 3. Função Type Guard para verificar em tempo de execução
export function isProfileType(value: unknown): value is ProfileTypes {
    return typeof value === 'string' && PROFILE_TYPES.includes(value as ProfileTypes);
}

const USERS_PER_PAGE = 1000;
const PROFILE_PHOTO_BUCKET = 'user';
const INSTITUTION_IMAGE_BUCKET = 'instituicao';

const PROFILE_PHOTO_EXTENSIONS: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
};

const INSTITUTION_IMAGE_EXTENSIONS: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
};

function createAdminClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !secretKey) return null;

    return createClient(supabaseUrl, secretKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}

export async function getProfileFunction(
    userId: string,
): Promise<{ funcao: ProfileFunction | null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            funcao: null,
            error: 'Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente do servidor.',
        };
    }

    const { data, error } = await supabase
        .from('perfil')
        .select('funcao')
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        console.error('Failed to load user profile function:', error);
        return { funcao: null, error: 'Não foi possível verificar a função do perfil.' };
    }

    const funcao = data?.funcao;
    if (isProfileType(funcao)) {
        return { funcao, error: null };
    }

    if (data) {
        console.error('User profile has an unsupported function:', funcao);
    }

    return { funcao: null, error: null };
}

export async function getStudentSignupOptions(): Promise<
    { data: StudentSignupOptions; error: null }
    | { data: null; error: string }
> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'O cadastro não está configurado. Configure SUPABASE_SECRET_KEY no servidor.',
        };
    }

    const { data: universities, error: universitiesError } = await supabase
        .from('instituicao')
        .select('id, nome, sigla')
        .order('nome');

    if (universitiesError) {
        console.error('Failed to load universities for student signup:', universitiesError);
        return { data: null, error: 'Não foi possível carregar as instituições para o cadastro.' };
    }

    const { data: unidades, error: unidadesError } = await supabase
        .from('unidade')
        .select('id, nome, instituicao_id')
        .order('nome');

    if (unidadesError) {
        console.error('Failed to load unidades for student signup:', unidadesError);
        return { data: null, error: 'Não foi possível carregar os unidades para o cadastro.' };
    }

    const unidadeIds = (unidades ?? []).map((unidade) => unidade.id);
    const { data: courses, error: coursesError } = unidadeIds.length > 0
        ? await supabase
            .from('curso')
            .select('id, nome, unidade_id')
            .in('unidade_id', unidadeIds)
            .order('nome')
        : { data: [], error: null };

    if (coursesError) {
        console.error('Failed to load courses for student signup:', coursesError);
        return { data: null, error: 'Não foi possível carregar os cursos para o cadastro.' };
    }

    return {
        data: {
            instituicoes: (universities ?? []).map((university) => ({
                id: university.id,
                nome: university.nome ?? `Instituição ${university.id}`,
            })),
            unidades: (unidades ?? []).map((unidade) => ({
                id: unidade.id,
                instituicaoId: unidade.instituicao_id,
                nome: unidade.nome ?? `unidade ${unidade.id}`,
            })),
            cursos: (courses ?? []).map((course) => ({
                id: course.id,
                unidadeId: course.unidade_id,
                nome: course.nome,
            })),
        },
        error: null,
    };
}

export async function getAdoptionRegistration(
    userId: string,
): Promise<{ data: AdoptionRegistration | null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'As inscrições do programa não estão configuradas no servidor.',
        };
    }

    const { data, error } = await supabase
        .from('adocao_inscricao')
        .select('papel, unidade_id, curso_id, turno, interesses, outros_interesses, resumo, capacidade_calouros, ativo')
        .eq('perfil_id', userId)
        .maybeSingle();

    if (error) {
        console.error('Failed to load adoption registration:', error);
        return { data: null, error: 'Não foi possível carregar sua inscrição.' };
    }

    if (!data) return { data: null, error: null };

    const interestsAreValid = Array.isArray(data.interesses)
        && data.interesses.every((interest) => (
            typeof interest === 'string'
            && ADOPTION_INTERESTS.includes(interest as typeof ADOPTION_INTERESTS[number])
        ));
    const capacityIsValid = data.capacidade_calouros === null
        || (typeof data.capacidade_calouros === 'number'
            && Number.isSafeInteger(data.capacidade_calouros)
            && data.capacidade_calouros > 0
            && data.capacidade_calouros <= ADOPTION_CAPACITY_LIMIT);

    if (
        !isAdoptionRole(data.papel)
        || !isAdoptionShift(data.turno)
        || !Number.isSafeInteger(data.unidade_id)
        || !Number.isSafeInteger(data.curso_id)
        || !interestsAreValid
        || !capacityIsValid
        || typeof data.resumo !== 'string'
        || (data.outros_interesses !== null && typeof data.outros_interesses !== 'string')
        || typeof data.ativo !== 'boolean'
        || (data.papel === 'calouro' && data.capacidade_calouros !== null)
    ) {
        console.error('Adoption registration contains unsupported data:', data);
        return { data: null, error: 'Os dados da inscrição estão inválidos. Entre em contato com o suporte.' };
    }

    return {
        data: {
            papel: data.papel,
            unidadeId: data.unidade_id,
            cursoId: data.curso_id,
            turno: data.turno,
            interesses: data.interesses,
            outrosInteresses: data.outros_interesses ?? '',
            resumo: data.resumo,
            capacidadeCalouros: data.capacidade_calouros,
            ativo: data.ativo,
        },
        error: null,
    };
}

export async function getActiveAdoptionsCount(
    veteranId: string,
): Promise<{ data: number | null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'As inscrições do programa não estão configuradas no servidor.',
        };
    }

    const { count, error } = await supabase
        .from('adocao')
        .select('id', { count: 'exact', head: true })
        .eq('veterano_id', veteranId)
        .eq('status', 'aceito');

    if (error || count === null) {
        console.error('Failed to load active adoptions count:', error);
        return { data: null, error: 'Não foi possível carregar o número de adoções ativas.' };
    }

    return { data: count, error: null };
}

export async function createAdoptionRequest(
    calouroId: string,
    veteranoId: string,
    mensagem: string,
): Promise<{ error: string | null }> {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(calouroId) || !uuidPattern.test(veteranoId) || calouroId === veteranoId) {
        return { error: 'Não foi possível identificar o veterano selecionado.' };
    }
    if (mensagem.length > 500) {
        return { error: 'A mensagem deve ter até 500 caracteres.' };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return {
            error: 'As solicitações do programa não estão configuradas no servidor.',
        };
    }

    const [calouroResult, veteranoResult] = await Promise.all([
        supabase
            .from('adocao_inscricao')
            .select('papel, ativo')
            .eq('perfil_id', calouroId)
            .maybeSingle(),
        supabase
            .from('adocao_inscricao')
            .select('papel, ativo, capacidade_calouros')
            .eq('perfil_id', veteranoId)
            .maybeSingle(),
    ]);

    if (calouroResult.error) {
        console.error('Failed to validate freshman adoption registration:', calouroResult.error);
        return { error: 'Não foi possível validar sua inscrição no programa.' };
    }
    if (veteranoResult.error) {
        console.error('Failed to validate veteran adoption registration:', veteranoResult.error);
        return { error: 'Não foi possível validar a inscrição do veterano.' };
    }

    if (calouroResult.data?.papel !== 'calouro' || calouroResult.data.ativo !== true) {
        return { error: 'É necessária uma inscrição ativa como calouro para solicitar uma adoção.' };
    }
    if (
        veteranoResult.data?.papel !== 'veterano'
        || veteranoResult.data.ativo !== true
        || !isValidAdoptionCapacity(veteranoResult.data.capacidade_calouros)
    ) {
        return { error: 'Este veterano não possui uma inscrição ativa no programa.' };
    }

    const { data: existingRequest, error: existingRequestError } = await supabase
        .from('adocao')
        .select('id')
        .eq('calouro_id', calouroId)
        .eq('veterano_id', veteranoId)
        .in('status', ['pendente', 'aceito'])
        .limit(1)
        .maybeSingle();

    if (existingRequestError) {
        console.error('Failed to check for duplicate adoption request:', existingRequestError);
        return { error: 'Não foi possível verificar se já existe uma solicitação.' };
    }
    if (existingRequest) {
        return { error: 'Você já tem uma solicitação pendente ou uma adoção ativa com este veterano.' };
    }

    const { count, error: capacityError } = await supabase
        .from('adocao')
        .select('id', { count: 'exact', head: true })
        .eq('veterano_id', veteranoId)
        .eq('status', 'aceito');

    if (capacityError || count === null) {
        console.error('Failed to check veteran adoption capacity:', capacityError);
        return { error: 'Não foi possível verificar as vagas deste veterano.' };
    }
    if (
        veteranoResult.data.capacidade_calouros !== null
        && count >= veteranoResult.data.capacidade_calouros
    ) {
        return { error: 'Este veterano não possui mais vagas disponíveis.' };
    }

    const { error: insertError } = await supabase
        .from('adocao')
        .insert({
            calouro_id: calouroId,
            veterano_id: veteranoId,
            mensagem_solicitacao: mensagem || null,
            status: 'pendente',
            atualizado_em: new Date().toISOString(),
        });

    if (insertError) {
        console.error('Failed to create adoption request:', insertError);
        return { error: 'Não foi possível enviar a solicitação. Tente novamente.' };
    }

    return { error: null };
}

function getRelatedRecord<T>(records: RelatedRecords<T>): T | null {
    return Array.isArray(records) ? records[0] ?? null : records;
}

function isValidAdoptionCapacity(value: unknown): value is number | null {
    return value === null
        || (typeof value === 'number'
            && Number.isSafeInteger(value)
            && value > 0
            && value <= ADOPTION_CAPACITY_LIMIT);
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isReceivedAdoptionRequestStatus(
    value: unknown,
): value is ReceivedAdoptionRequest['status'] {
    return ADOPTION_REQUEST_STATUSES.some((status) => status === value);
}

export async function getAvailableVeterans(
    calouroId: string,
    calouroRegistration: AdoptionRegistration,
    veteranId?: string,
): Promise<{ data: AvailableVeteran[] | null; error: string | null }> {
    if (calouroRegistration.papel !== 'calouro' || !calouroRegistration.ativo) {
        return { data: null, error: 'É necessária uma inscrição ativa de calouro para ver os veteranos.' };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'As inscrições do programa não estão configuradas no servidor.',
        };
    }

    const veteranRegistrations: VeteranRegistrationRecord[] = [];
    const registrationPageSize = 500;
    let registrationOffset = 0;

    while (true) {
        let query = supabase
            .from('adocao_inscricao')
            .select(`
                perfil_id,
                unidade_id,
                curso_id,
                turno,
                interesses,
                outros_interesses,
                resumo,
                capacidade_calouros,
                perfil:perfil!adocao_inscricao_perfil_id_fkey (
                    nome
                ),
                unidade:unidade!adocao_inscricao_unidade_id_fkey (
                    nome
                ),
                curso:curso!adocao_inscricao_curso_id_fkey (
                    nome
                )
            `)
            .eq('papel', 'veterano')
            .eq('ativo', true)
            .neq('perfil_id', calouroId)
            .order('atualizado_em', { ascending: false });

        if (veteranId) {
            query = query.eq('perfil_id', veteranId);
        }

        const { data, error } = await query
            .range(registrationOffset, registrationOffset + registrationPageSize - 1);

        if (error) {
            console.error('Failed to load available adoption veterans:', error);
            return { data: null, error: 'Não foi possível carregar os veteranos disponíveis.' };
        }

        const page: VeteranRegistrationRecord[] = data ?? [];
        veteranRegistrations.push(...page);
        if (page.length < registrationPageSize) break;
        registrationOffset += registrationPageSize;
    }

    const normalizedVeterans: Array<{
        perfilId: string;
        unidadeId: number;
        cursoId: number;
        nome: string;
        unidade: string;
        curso: string;
        turno: AdoptionShift;
        interesses: string[];
        outrosInteresses: string;
        resumo: string;
        capacidade: number | null;
    }> = [];

    for (const registration of veteranRegistrations) {
        const profile = getRelatedRecord(registration.perfil);
        const unit = getRelatedRecord(registration.unidade);
        const course = getRelatedRecord(registration.curso);
        const interests = registration.interesses;

        if (
            typeof registration.perfil_id !== 'string'
            || typeof registration.unidade_id !== 'number'
            || !Number.isSafeInteger(registration.unidade_id)
            || typeof registration.curso_id !== 'number'
            || !Number.isSafeInteger(registration.curso_id)
            || typeof profile?.nome !== 'string'
            || !profile.nome.trim()
            || typeof unit?.nome !== 'string'
            || typeof course?.nome !== 'string'
            || !isAdoptionShift(registration.turno)
            || !isValidAdoptionCapacity(registration.capacidade_calouros)
            || !isStringArray(interests)
            || (registration.outros_interesses !== null
                && typeof registration.outros_interesses !== 'string')
            || typeof registration.resumo !== 'string'
        ) {
            console.error('Available veteran registration contains unsupported data:', registration);
            return { data: null, error: 'Uma inscrição de veterano contém dados inválidos.' };
        }

        normalizedVeterans.push({
            perfilId: registration.perfil_id,
            unidadeId: registration.unidade_id,
            cursoId: registration.curso_id,
            nome: profile.nome.trim(),
            unidade: unit.nome,
            curso: course.nome,
            turno: registration.turno,
            interesses: interests,
            outrosInteresses: registration.outros_interesses ?? '',
            resumo: registration.resumo,
            capacidade: registration.capacidade_calouros,
        });
    }

    if (normalizedVeterans.length === 0) {
        return { data: [], error: null };
    }

    const acceptedAdoptions = new Map<string, number>();
    const adoptionStatuses = new Map<
        string,
        'pendente' | 'aceito' | 'adotado_por_outro'
    >();
    const veteranIdBatchSize = 200;
    const adoptionPageSize = 500;

    for (let batchStart = 0; batchStart < normalizedVeterans.length; batchStart += veteranIdBatchSize) {
        const veteranIds = normalizedVeterans
            .slice(batchStart, batchStart + veteranIdBatchSize)
            .map((veteran) => veteran.perfilId);
        let adoptionOffset = 0;

        while (true) {
            const { data, error } = await supabase
                .from('adocao')
                .select('veterano_id')
                .in('veterano_id', veteranIds)
                .eq('status', 'aceito')
                .range(adoptionOffset, adoptionOffset + adoptionPageSize - 1);

            if (error) {
                console.error('Failed to load accepted adoptions for veteran availability:', error);
                return { data: null, error: 'Não foi possível verificar as vagas dos veteranos.' };
            }

            const page = data ?? [];
            for (const adoption of page) {
                if (typeof adoption.veterano_id === 'string') {
                    acceptedAdoptions.set(
                        adoption.veterano_id,
                        (acceptedAdoptions.get(adoption.veterano_id) ?? 0) + 1,
                    );
                }
            }

            if (page.length < adoptionPageSize) break;
            adoptionOffset += adoptionPageSize;
        }

        const { data: requesterAdoptions, error: requesterAdoptionsError } = await supabase
            .from('adocao')
            .select('veterano_id, status')
            .eq('calouro_id', calouroId)
            .in('veterano_id', veteranIds)
            .in('status', ['pendente', 'aceito', 'adotado_por_outro']);

        if (requesterAdoptionsError) {
            console.error('Failed to load adoption request statuses:', requesterAdoptionsError);
            return { data: null, error: 'Não foi possível verificar suas solicitações anteriores.' };
        }

        for (const adoption of requesterAdoptions ?? []) {
            if (
                typeof adoption.veterano_id === 'string'
                && (
                    adoption.status === 'pendente'
                    || adoption.status === 'aceito'
                    || adoption.status === 'adotado_por_outro'
                )
            ) {
                const currentStatus = adoptionStatuses.get(adoption.veterano_id);
                if (adoption.status === 'aceito' || currentStatus === undefined) {
                    adoptionStatuses.set(adoption.veterano_id, adoption.status);
                }
            }
        }
    }

    const veteransWithAvailability: Array<{
        compatibilityScore: number;
        veteran: AvailableVeteran;
    }> = [];

    for (const veteran of normalizedVeterans) {
        const acceptedCount = acceptedAdoptions.get(veteran.perfilId) ?? 0;
        if (veteran.capacidade !== null && acceptedCount >= veteran.capacidade) continue;

        const interests = veteran.interesses.filter((interest) => (
            ADOPTION_INTERESTS.some((allowedInterest) => allowedInterest === interest)
        ));
        const sharedInterests = interests.filter((interest) => (
            calouroRegistration.interesses.includes(interest)
        ));
        const additionalInterests = veteran.outrosInteresses
            .split(',')
            .map((interest) => interest.trim())
            .filter(Boolean);
        const compatibilityScore = (
            (veteran.cursoId === calouroRegistration.cursoId ? 4 : 0)
            + (veteran.unidadeId === calouroRegistration.unidadeId ? 2 : 0)
            + (
                veteran.turno === calouroRegistration.turno
                || veteran.turno === 'sem_preferencia'
                || calouroRegistration.turno === 'sem_preferencia'
                    ? 1
                    : 0
            )
            + sharedInterests.length
        );

        veteransWithAvailability.push({
            compatibilityScore,
            veteran: {
                perfilId: veteran.perfilId,
                nome: veteran.nome,
                unidade: veteran.unidade,
                curso: veteran.curso,
                turno: veteran.turno,
                turnoLabel: ADOPTION_SHIFTS.find((shift) => shift.value === veteran.turno)?.label
                    ?? veteran.turno,
                interesses: [...interests, ...additionalInterests],
                interessesEmComum: sharedInterests,
                outrosInteresses: veteran.outrosInteresses,
                resumo: veteran.resumo,
                vagasRestantes: veteran.capacidade === null
                    ? null
                    : veteran.capacidade - acceptedCount,
                statusSolicitacao: adoptionStatuses.get(veteran.perfilId) ?? null,
            },
        });
    }

    veteransWithAvailability.sort((first, second) => (
        second.compatibilityScore - first.compatibilityScore
        || first.veteran.nome.localeCompare(second.veteran.nome, 'pt-BR')
    ));

    return {
        data: veteransWithAvailability.map(({ veteran }) => veteran),
        error: null,
    };
}

export async function getReceivedAdoptionRequests(
    veteranId: string,
): Promise<{ data: ReceivedAdoptionRequest[] | null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'As solicitações do programa não estão configuradas no servidor.',
        };
    }

    const { data: registration, error: registrationError } = await supabase
        .from('adocao_inscricao')
        .select('papel, ativo')
        .eq('perfil_id', veteranId)
        .maybeSingle();

    if (registrationError) {
        console.error('Failed to validate veteran registration for received requests:', registrationError);
        return { data: null, error: 'Não foi possível validar sua inscrição no programa.' };
    }
    if (registration?.papel !== 'veterano' || registration.ativo !== true) {
        return { data: null, error: 'É necessária uma inscrição ativa como veterano para ver as solicitações.' };
    }

    const { data, error } = await supabase
        .from('adocao')
        .select(`
            id,
            criado_em,
            mensagem_solicitacao,
            status,
            calouro:perfil!adocao_calouro_id_fkey (
                nome
            )
        `)
        .eq('veterano_id', veteranId)
        .order('criado_em', { ascending: false });

    if (error) {
        console.error('Failed to load received adoption requests:', error);
        return { data: null, error: 'Não foi possível carregar as solicitações recebidas.' };
    }

    const requests: ReceivedAdoptionRequest[] = [];
    const records: ReceivedAdoptionRequestRecord[] = data ?? [];

    for (const request of records) {
        const calouro = getRelatedRecord(request.calouro);
        if (
            typeof request.id !== 'number'
            || !Number.isSafeInteger(request.id)
            || request.id <= 0
            || typeof request.criado_em !== 'string'
            || Number.isNaN(Date.parse(request.criado_em))
            || (request.mensagem_solicitacao !== null
                && typeof request.mensagem_solicitacao !== 'string')
            || !isReceivedAdoptionRequestStatus(request.status)
            || typeof calouro?.nome !== 'string'
            || !calouro.nome.trim()
        ) {
            console.error('Received adoption request contains unsupported data:', request);
            return { data: null, error: 'Uma solicitação recebida contém dados inválidos.' };
        }

        requests.push({
            id: request.id,
            calouroNome: calouro.nome.trim(),
            mensagem: request.mensagem_solicitacao,
            status: request.status,
            criadoEm: request.criado_em,
        });
    }

    return { data: requests, error: null };
}

export async function getReceivedAdoptionRequestDetails(
    veteranId: string,
    requestId: number,
): Promise<{ data: ReceivedAdoptionRequestDetails | null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            data: null,
            error: 'As solicitações do programa não estão configuradas no servidor.',
        };
    }

    const { data: veteranRegistration, error: veteranRegistrationError } = await supabase
        .from('adocao_inscricao')
        .select('papel, ativo')
        .eq('perfil_id', veteranId)
        .maybeSingle();

    if (veteranRegistrationError) {
        console.error('Failed to validate veteran registration for request details:', veteranRegistrationError);
        return { data: null, error: 'Não foi possível validar sua inscrição no programa.' };
    }
    if (veteranRegistration?.papel !== 'veterano' || veteranRegistration.ativo !== true) {
        return { data: null, error: 'É necessária uma inscrição ativa como veterano para ver esta solicitação.' };
    }

    const { data: request, error: requestError } = await supabase
        .from('adocao')
        .select('id, criado_em, mensagem_solicitacao, status, calouro_id')
        .eq('id', requestId)
        .eq('veterano_id', veteranId)
        .maybeSingle();

    if (requestError) {
        console.error('Failed to load received adoption request details:', requestError);
        return { data: null, error: 'Não foi possível carregar os detalhes da solicitação.' };
    }
    if (!request) return { data: null, error: null };

    const { data: registration, error: registrationError } = await supabase
        .from('adocao_inscricao')
        .select(`
            papel,
            turno,
            interesses,
            resumo,
            perfil:perfil!adocao_inscricao_perfil_id_fkey (
                nome,
                sobrenome
            ),
            unidade:unidade!adocao_inscricao_unidade_id_fkey (
                nome
            ),
            curso:curso!adocao_inscricao_curso_id_fkey (
                nome
            )
        `)
        .eq('perfil_id', request.calouro_id)
        .maybeSingle();

    if (registrationError) {
        console.error('Failed to load freshman registration for adoption request:', registrationError);
        return { data: null, error: 'Não foi possível carregar os dados do calouro.' };
    }
    if (!registration) {
        return { data: null, error: 'A inscrição do calouro não está mais disponível.' };
    }

    const student = registration as AdoptionRequestRegistrationRecord;
    const profile = getRelatedRecord(student.perfil);
    const unit = getRelatedRecord(student.unidade);
    const course = getRelatedRecord(student.curso);

    if (
        typeof request.id !== 'number'
        || !Number.isSafeInteger(request.id)
        || request.id <= 0
        || typeof request.criado_em !== 'string'
        || Number.isNaN(Date.parse(request.criado_em))
        || (request.mensagem_solicitacao !== null
            && typeof request.mensagem_solicitacao !== 'string')
        || !isReceivedAdoptionRequestStatus(request.status)
        || student.papel !== 'calouro'
        || !isAdoptionShift(student.turno)
        || !isStringArray(student.interesses)
        || typeof student.resumo !== 'string'
        || typeof profile?.nome !== 'string'
        || !profile.nome.trim()
        || (profile.sobrenome !== null && typeof profile.sobrenome !== 'string')
        || typeof unit?.nome !== 'string'
        || typeof course?.nome !== 'string'
    ) {
        console.error('Received adoption request details contain unsupported data:', {
            request,
            registration: student,
        });
        return { data: null, error: 'Os dados da solicitação ou do calouro são inválidos.' };
    }

    return {
        data: {
            id: request.id,
            calouroNome: profile.nome.trim(),
            mensagem: request.mensagem_solicitacao,
            status: request.status,
            criadoEm: request.criado_em,
            calouro: {
                sobrenome: profile.sobrenome,
                curso: course.nome,
                unidade: unit.nome,
                turnoLabel: ADOPTION_SHIFTS.find((shift) => shift.value === student.turno)?.label
                    ?? student.turno,
                interesses: student.interesses,
                resumo: student.resumo,
            },
        },
        error: null,
    };
}

export async function resolveReceivedAdoptionRequest(
    veteranId: string,
    requestId: number,
    decision: AdoptionRequestDecision,
): Promise<{ error: string | null }> {
    if (!Number.isSafeInteger(requestId) || requestId <= 0) {
        return { error: 'A solicitação selecionada é inválida.' };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'As solicitações do programa não estão configuradas no servidor.' };
    }

    const { data, error } = await supabase.rpc('resolve_adoption_request', {
        p_veteran_id: veteranId,
        p_request_id: requestId,
        p_decision: decision,
    });

    if (error) {
        console.error('Failed to resolve received adoption request:', error);
        return { error: 'Não foi possível atualizar a solicitação. Tente novamente.' };
    }

    switch (data) {
        case 'atualizado':
            return { error: null };
        case 'capacidade_esgotada':
            return { error: 'Você não possui mais vagas disponíveis para aceitar esta solicitação.' };
        case 'adotado_por_outro':
            return { error: 'Este calouro já foi adotado por outra pessoa; a solicitação foi encerrada.' };
        case 'ja_decidido':
            return { error: 'Esta solicitação já foi respondida.' };
        case 'nao_encontrado':
            return { error: 'A solicitação não foi encontrada ou não pertence a você.' };
        case 'veterano_invalido':
            return { error: 'É necessária uma inscrição ativa como veterano para responder.' };
        case 'entrada_invalida':
            return { error: 'Os dados para responder à solicitação são inválidos.' };
        default:
            console.error('Adoption request decision returned an unexpected result:', data);
            return { error: 'Não foi possível confirmar a resposta da solicitação.' };
    }
}

export async function saveAdoptionRegistration(
    userId: string,
    registration: AdoptionRegistrationInput,
): Promise<{ error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'As inscrições do programa não estão configuradas no servidor.' };
    }

    if (
        !isAdoptionRole(registration.papel)
        || !isAdoptionShift(registration.turno)
        || registration.interesses.some((interest) => (
            !ADOPTION_INTERESTS.includes(interest as typeof ADOPTION_INTERESTS[number])
        ))
        || !Number.isSafeInteger(registration.unidadeId)
        || !Number.isSafeInteger(registration.cursoId)
        || !Number.isSafeInteger(registration.instituicaoId)
    ) {
        return { error: 'Confira o papel e os dados acadêmicos selecionados.' };
    }

    if (
        registration.resumo.length > 500
        || registration.outrosInteresses.length > 300
        || (registration.papel === 'veterano'
            && registration.capacidadeCalouros !== null
            && (!Number.isSafeInteger(registration.capacidadeCalouros)
                || registration.capacidadeCalouros < 1
                || registration.capacidadeCalouros > ADOPTION_CAPACITY_LIMIT))
        || (registration.papel === 'calouro' && registration.capacidadeCalouros !== null)
    ) {
        return { error: 'Confira o resumo, interesses e capacidade informados.' };
    }

    const { data: unit, error: unitError } = await supabase
        .from('unidade')
        .select('instituicao_id')
        .eq('id', registration.unidadeId)
        .maybeSingle();

    if (unitError) {
        console.error('Failed to validate adoption registration unit:', unitError);
        return { error: 'Não foi possível validar a unidade selecionada.' };
    }
    if (!unit || unit.instituicao_id !== registration.instituicaoId) {
        return { error: 'A unidade não pertence à instituição selecionada.' };
    }

    const { data: course, error: courseError } = await supabase
        .from('curso')
        .select('id')
        .eq('id', registration.cursoId)
        .eq('unidade_id', registration.unidadeId)
        .maybeSingle();

    if (courseError) {
        console.error('Failed to validate adoption registration course:', courseError);
        return { error: 'Não foi possível validar o curso selecionado.' };
    }
    if (!course) {
        return { error: 'O curso selecionado não pertence à unidade informada.' };
    }

    const { error } = await supabase
        .from('adocao_inscricao')
        .upsert({
            perfil_id: userId,
            papel: registration.papel,
            unidade_id: registration.unidadeId,
            curso_id: registration.cursoId,
            turno: registration.turno,
            interesses: registration.interesses,
            outros_interesses: registration.outrosInteresses || null,
            resumo: registration.resumo,
            capacidade_calouros: registration.papel === 'veterano'
                ? registration.capacidadeCalouros
                : null,
            ativo: true,
            atualizado_em: new Date().toISOString(),
        }, { onConflict: 'perfil_id' });

    if (error) {
        console.error('Failed to save adoption registration:', error);
        return { error: 'Não foi possível salvar sua inscrição. Tente novamente.' };
    }

    return { error: null };
}

export async function cancelAdoptionRegistration(
    userId: string,
): Promise<{ error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'As inscrições do programa não estão configuradas no servidor.' };
    }

    const { data, error } = await supabase
        .from('adocao_inscricao')
        .update({ ativo: false, atualizado_em: new Date().toISOString() })
        .eq('perfil_id', userId)
        .select('perfil_id')
        .maybeSingle();

    if (error) {
        console.error('Failed to cancel adoption registration:', error);
        return { error: 'Não foi possível cancelar sua inscrição.' };
    }
    if (!data) {
        return { error: 'Não encontramos uma inscrição para cancelar.' };
    }

    return { error: null };
}

export async function createProfile(
    userId: string,
    profile: {
        nome: string;
        sobrenome: string;
        instituicaoId: number;
        unidadeId: number;
        cursoId: number;
        anoIngresso: number;
        semestreIngresso: number | null;
    },
): Promise<{ error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'O cadastro não está configurado. Configure SUPABASE_SECRET_KEY no servidor.' };
    }

    const { data: unidade, error: unidadeError } = await supabase
        .from('unidade')
        .select('id')
        .eq('id', profile.unidadeId)
        .eq('instituicao_id', profile.instituicaoId)
        .maybeSingle();

    if (unidadeError) {
        console.error('Failed to validate unidade for student signup:', unidadeError);
        return { error: 'Não foi possível validar a instituição e o unidade selecionados.' };
    }

    if (!unidade) {
        return { error: 'O unidade selecionado não pertence à instituição escolhida.' };
    }

    const { data: course, error: courseError } = await supabase
        .from('curso')
        .select('id')
        .eq('id', profile.cursoId)
        .eq('unidade_id', profile.unidadeId)
        .maybeSingle();

    if (courseError) {
        console.error('Failed to validate course for student signup:', courseError);
        return { error: 'Não foi possível validar o curso selecionado.' };
    }

    if (!course) {
        return { error: 'Escolha um curso disponível no unidade selecionado.' };
    }

    const { error: insertError } = await supabase
        .from('perfil')
        .insert({
            id: userId,
            nome: profile.nome,
            sobrenome: profile.sobrenome || null,
            unidade_id: profile.unidadeId,
            curso_id: profile.cursoId,
            ano_ingresso: profile.anoIngresso,
            semestre_ingresso: profile.semestreIngresso,
            funcao: 'aluno',
        });

    if (insertError) {
        console.error('Failed to create student profile:', insertError);
        return { error: 'Não foi possível criar o perfil da conta.' };
    }

    return { error: null };
}

export async function deleteAuthUser(userId: string): Promise<void> {
    const supabase = createAdminClient();
    if (!supabase) {
        console.error('Cannot remove incomplete signup: Supabase admin client is not configured.');
        return;
    }

    const { error } = await supabase.auth.admin.deleteUser(userId);
    if (error) {
        console.error('Failed to remove incomplete signup user:', error);
    }
}

export async function getStaffProfileSummary(
    userId: string,
): Promise<StaffProfileSummary | null> {
    const supabase = createAdminClient();
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('perfil')
        .select(`
            nome,
            funcao,
            foto_perfil_url,
            unidade:unidade!perfil_unidade_id_fkey (
                id,
                nome,
                cidade,
                estado,
                endereco,
                logo_url,
                instituicao:instituicao!unidade_instituicao_id_fkey (
                    id,
                    nome,
                    sigla,
                    logo_url
                )
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (error || !data) return null;

    const rawunidade = Array.isArray(data.unidade) ? data.unidade[0] ?? null : data.unidade ?? null;
    const unidade = rawunidade
        ? {
            id: typeof rawunidade.id === 'number' ? rawunidade.id : null,
            nome: typeof rawunidade.nome === 'string' ? rawunidade.nome : null,
            cidade: typeof rawunidade.cidade === 'string' ? rawunidade.cidade : null,
            estado: typeof rawunidade.estado === 'string' ? rawunidade.estado : null,
            endereco: typeof rawunidade.endereco === 'string' ? rawunidade.endereco : null,
            logo_url: typeof rawunidade.logo_url === 'string' ? rawunidade.logo_url : null,
            instituicao: (() => {
                const rawinstituicao = Array.isArray(rawunidade.instituicao)
                    ? rawunidade.instituicao[0] ?? null
                    : rawunidade.instituicao ?? null;

                return rawinstituicao
                    ? {
                        id: typeof rawinstituicao.id === 'number' ? rawinstituicao.id : null,
                        nome: typeof rawinstituicao.nome === 'string' ? rawinstituicao.nome : null,
                        sigla: typeof rawinstituicao.sigla === 'string' ? rawinstituicao.sigla : null,
                        logo_url: typeof rawinstituicao.logo_url === 'string' ? rawinstituicao.logo_url : null,
                    }
                    : null;
            })(),
        }
        : null;

    const instituicao = unidade?.instituicao ?? null;
    const fotoPerfilPath = data.foto_perfil_url;
    let fotoPerfilUrl: string | null = null;

    if (typeof fotoPerfilPath === 'string' && fotoPerfilPath) {
        if (/^https?:\/\//i.test(fotoPerfilPath)) {
            fotoPerfilUrl = fotoPerfilPath;
        } else {
            const supabase = createAdminClient();
            const { data: photo, error: photoError } = supabase
                ? await supabase.storage
                    .from(PROFILE_PHOTO_BUCKET)
                    .createSignedUrl(fotoPerfilPath, 60 * 60)
                : { data: null, error: new Error('Supabase admin client is not configured.') };

            if (photoError) {
                console.error('Failed to create signed URL for header profile photo:', photoError);
            } else {
                fotoPerfilUrl = photo.signedUrl;
            }
        }
    }

    return {
        nome: typeof data.nome === 'string' ? data.nome : null,
        fotoPerfilUrl,
        funcao: isProfileType(data.funcao) ? data.funcao : null,
        unidade,
        instituicao,
    };
}

export async function getStaffProfileEditor(
    userId: string,
): Promise<{ data: StaffProfileEditorData; error: null } | { data: null; error: string }> {
    const supabase = createAdminClient();

    if (!supabase) {
        return {
            data: null,
            error: 'A edição de perfil não está configurada. Configure SUPABASE_SECRET_KEY no servidor.',
        };
    }

    const { data: profile, error: profileError } = await supabase
        .from('perfil')
        .select(`
            nome,
            sobrenome,
            ra,
            foto_perfil_url,
            unidade_id,
            curso_id,
            ano_ingresso,
            semestre_ingresso,
            unidade:unidade!perfil_unidade_id_fkey (
                instituicao_id
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (profileError) {
        console.error('Failed to load profile for editing:', profileError);
        return { data: null, error: 'Não foi possível carregar seus dados. Tente novamente.' };
    }

    if (!profile) {
        return { data: null, error: 'Não foi encontrado um perfil para esta conta.' };
    }

    const fotoPerfilPath = profile.foto_perfil_url ?? null;
    let fotoPerfilUrl = fotoPerfilPath;
    let fotoPerfilError: string | null = null;
    if (fotoPerfilPath && !/^https?:\/\//i.test(fotoPerfilPath)) {
        const { data: photo, error: photoError } = await supabase.storage
            .from(PROFILE_PHOTO_BUCKET)
            .createSignedUrl(fotoPerfilPath, 60 * 60);

        if (photoError) {
            console.error('Failed to create signed URL for staff profile photo:', photoError);
            fotoPerfilUrl = null;
            fotoPerfilError = 'Não foi possível carregar a foto atual. Você ainda pode escolher outra.';
        } else {
            fotoPerfilUrl = photo.signedUrl;
        }
    }

    const rawunidade = Array.isArray(profile.unidade) ? profile.unidade[0] ?? null : profile.unidade;
    const universityId = rawunidade?.instituicao_id;
    if (typeof universityId !== 'number') {
        return { data: null, error: 'Não foi possível identificar a instituição do seu unidade.' };
    }

    const { data: unidades, error: unidadesError } = await supabase
        .from('unidade')
        .select('id, nome')
        .eq('instituicao_id', universityId)
        .order('nome');

    if (unidadesError) {
        console.error('Failed to load unidades for profile editing:', unidadesError);
        return { data: null, error: 'Não foi possível carregar os unidades da sua instituição.' };
    }

    const unidadeIds = (unidades ?? []).map((unidade) => unidade.id);
    const { data: courses, error: coursesError } = unidadeIds.length > 0
        ? await supabase
            .from('curso')
            .select('id, nome, unidade_id')
            .in('unidade_id', unidadeIds)
            .order('nome')
        : { data: [], error: null };

    if (coursesError) {
        console.error('Failed to load courses for profile editing:', coursesError);
        return { data: null, error: 'Não foi possível carregar os cursos da sua instituição.' };
    }

    return {
        data: {
            nome: profile.nome,
            sobrenome: profile.sobrenome ?? '',
            ra: profile.ra ?? '',
            fotoPerfilUrl,
            temFotoPerfil: Boolean(fotoPerfilPath),
            fotoPerfilError,
            unidadeId: profile.unidade_id,
            cursoId: profile.curso_id,
            anoIngresso: profile.ano_ingresso,
            semestreIngresso: profile.semestre_ingresso ?? null,
            unidades: (unidades ?? []).map((unidade) => ({
                id: unidade.id,
                nome: unidade.nome ?? `unidade ${unidade.id}`,
            })),
            cursos: (courses ?? []).map((course) => ({
                id: course.id,
                unidadeId: course.unidade_id,
                nome: course.nome,
            })),
        },
        error: null,
    };
}

export async function updateStaffProfile(
    userId: string,
    profileUpdate: StaffProfileUpdate,
): Promise<{ error: string | null }> {
    const supabase = createAdminClient();

    if (!supabase) {
        return { error: 'A edição de perfil não está configurada. Configure SUPABASE_SECRET_KEY no servidor.' };
    }

    const { data: profile, error: profileError } = await supabase
        .from('perfil')
        .select(`
            foto_perfil_url,
            unidade:unidade!perfil_unidade_id_fkey (
                instituicao_id
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (profileError) {
        console.error('Failed to verify profile institution:', profileError);
        return { error: 'Não foi possível validar seu perfil. Tente novamente.' };
    }

    if (!profile) {
        return { error: 'Não foi encontrado um perfil para esta conta.' };
    }

    const rawunidade = Array.isArray(profile.unidade) ? profile.unidade[0] ?? null : profile.unidade;
    const universityId = rawunidade?.instituicao_id;
    if (typeof universityId !== 'number') {
        return { error: 'Não foi possível identificar a instituição do seu unidade.' };
    }

    const { data: unidade, error: unidadeError } = await supabase
        .from('unidade')
        .select('id')
        .eq('id', profileUpdate.unidadeId)
        .eq('instituicao_id', universityId)
        .maybeSingle();

    if (unidadeError) {
        console.error('Failed to validate selected unidade:', unidadeError);
        return { error: 'Não foi possível validar o unidade escolhido.' };
    }

    if (!unidade) {
        return { error: 'Escolha um unidade da mesma instituição do seu perfil atual.' };
    }

    const { data: course, error: courseError } = await supabase
        .from('curso')
        .select('id')
        .eq('id', profileUpdate.cursoId)
        .eq('unidade_id', profileUpdate.unidadeId)
        .maybeSingle();

    if (courseError) {
        console.error('Failed to validate selected course:', courseError);
        return { error: 'Não foi possível validar o curso escolhido.' };
    }

    if (!course) {
        return { error: 'Escolha um curso disponível no unidade selecionado.' };
    }

    const profileChanges = {
        nome: profileUpdate.nome,
        sobrenome: profileUpdate.sobrenome,
        ra: profileUpdate.ra,
        unidade_id: profileUpdate.unidadeId,
        curso_id: profileUpdate.cursoId,
        ano_ingresso: profileUpdate.anoIngresso,
        semestre_ingresso: profileUpdate.semestreIngresso,
        ...(profileUpdate.fotoPerfilUrl !== undefined
            ? { foto_perfil_url: profileUpdate.fotoPerfilUrl }
            : {}),
    };

    const { error: updateError } = await supabase
        .from('perfil')
        .update(profileChanges)
        .eq('id', userId);

    if (updateError) {
        console.error('Failed to update staff profile:', updateError);
        return { error: 'Não foi possível salvar seus dados. Tente novamente.' };
    }

    if (
        profileUpdate.fotoPerfilUrl !== undefined
        && profile.foto_perfil_url
        && profile.foto_perfil_url !== profileUpdate.fotoPerfilUrl
        && isOwnedProfilePhotoPath(profile.foto_perfil_url, userId)
    ) {
        await deleteStaffProfilePhoto(profile.foto_perfil_url);
    }

    return { error: null };
}

export async function uploadStaffProfilePhoto(
    userId: string,
    file: File,
): Promise<{ path: string; error: null } | { path: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return {
            path: null,
            error: 'O upload de foto não está configurado. Configure SUPABASE_SECRET_KEY no servidor.',
        };
    }

    const extension = PROFILE_PHOTO_EXTENSIONS[file.type];
    if (!extension) {
        return { path: null, error: 'Formato de imagem não permitido.' };
    }

    const path = `profile/${userId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
        .from(PROFILE_PHOTO_BUCKET)
        .upload(path, file, {
            contentType: file.type,
            upsert: false,
        });

    if (error) {
        console.error('Failed to upload staff profile photo:', error);
        return { path: null, error: 'Não foi possível enviar a foto. Tente novamente.' };
    }

    return { path, error: null };
}

export async function deleteStaffProfilePhoto(path: string): Promise<void> {
    const supabase = createAdminClient();
    if (!supabase) {
        console.error('Cannot remove uploaded profile photo: Supabase admin client is not configured.');
        return;
    }

    const { error } = await supabase.storage
        .from(PROFILE_PHOTO_BUCKET)
        .remove([path]);

    if (error) {
        console.error('Failed to remove unreferenced staff profile photo:', error);
    }
}

function isOwnedProfilePhotoPath(path: string, userId: string): boolean {
    return path.startsWith(`profile/${userId}/`) && !/^https?:\/\//i.test(path);
}

export async function listActiveAuthUsers(): Promise<{
    users: ActiveAuthUser[];
    error: string | null;
}> {
    const supabase = createAdminClient();

    if (!supabase) {
        return {
            users: [],
            error: 'Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente do servidor.',
        };
    }

    const users: ActiveAuthUser[] = [];

    for (let page = 1; ; page += 1) {
        const { data, error } = await supabase.auth.admin.listUsers({
            page,
            perPage: USERS_PER_PAGE,
        });

        if (error) {
            return {
                users: [],
                error: 'Não foi possível carregar as contas. Verifique a chave secreta do Supabase.',
            };
        }

        const now = Date.now();
        const eligibleUsers = data.users.filter((user) => {
            const isBanned = user.banned_until && Date.parse(user.banned_until) > now;
            return Boolean(user.email && user.email_confirmed_at && !user.deleted_at && !isBanned);
        });

        const { data: profiles, error: profilesError } = eligibleUsers.length > 0
            ? await supabase
                .from('perfil')
                .select('id, funcao')
                .in('id', eligibleUsers.map((user) => user.id))
            : { data: [], error: null };

        if (profilesError) {
            console.error('Failed to load profile functions for active users:', profilesError);
            return {
                users: [],
                error: 'Não foi possível carregar as funções dos perfis.',
            };
        }

        const functionsByUserId = new Map(
            (profiles ?? []).map((profile) => [profile.id, profile.funcao]),
        );

        for (const user of eligibleUsers) {
            const funcao = functionsByUserId.get(user.id);
            if (!isStaffRole(funcao) || !user.email) continue;

            const name = [user.user_metadata?.full_name, user.user_metadata?.name]
                .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
                ?.trim() ?? '';

            users.push({
                id: user.id,
                email: user.email,
                name,
                funcao,
                createdAt: user.created_at,
                lastSignInAt: user.last_sign_in_at ?? null,
            });
        }

        if (data.users.length < USERS_PER_PAGE) {
            break;
        }
    }

    users.sort((first, second) => {
        const firstActivity = first.lastSignInAt ?? first.createdAt;
        const secondActivity = second.lastSignInAt ?? second.createdAt;
        return Date.parse(secondActivity) - Date.parse(firstActivity);
    });

    return { users, error: null };
}

// Instituicao

export type InstituicaoSummary = {
            nome: string | null;
            sigla: string | null;
            logo_url: string | null;
            banner_url: string | null;
            site_oficial: string | null;
        };

export type InstituicaoEditorData = {
    id: number;
    nome: string;
    sigla: string;
    logoUrl: string;
    bannerUrl: string;
    siteOficial: string;
};

type InstituicaoUpdate = Omit<InstituicaoEditorData, 'id' | 'logoUrl' | 'bannerUrl'> & {
    logoUrl?: string;
    bannerUrl?: string;
};

export type UnidadeEditorData = {
    id: number;
    nome: string;
    cidade: string;
    estado: string;
    endereco: string;
    logoUrl: string;
    socialChannels: UnidadeSocialChannel[];
};

export type UnidadeUpdate = Omit<UnidadeEditorData, 'id' | 'logoUrl' | 'socialChannels'> & {
    logoUrl?: string;
};

function isWhatsAppChannelType(value: unknown): value is WhatsAppChannelType {
    return value === 'group' || value === 'entity' || value === 'user';
}

function parseUnidadeSocialChannel(value: unknown): UnidadeSocialChannel | null {
    if (typeof value !== 'object' || value === null) {
        return null;
    }

    const row = value as Record<string, unknown>;
    const id = Number(row.id);
    if (
        !Number.isSafeInteger(id)
        || id <= 0
        || !isSocialPlatform(row.plataforma)
        || typeof row.nome !== 'string'
        || typeof row.descricao !== 'string'
        || typeof row.url !== 'string'
        || !isHttpUrl(row.url)
        || (row.username !== null && typeof row.username !== 'string')
        || (row.tipo !== null && !isWhatsAppChannelType(row.tipo))
    ) {
        return null;
    }

    return {
        id,
        platform: row.plataforma,
        name: row.nome,
        description: row.descricao,
        url: row.url,
        username: typeof row.username === 'string' ? row.username : '',
        type: isWhatsAppChannelType(row.tipo) ? row.tipo : null,
    };
}

export async function uploadInstituicaoImage(
    instituicaoId: number,
    file: File,
    tipo: 'logo' | 'banner',
): Promise<{ url: string; error: null } | { url: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { url: null, error: 'O envio de imagens não está configurado no servidor.' };
    }

    const extension = INSTITUTION_IMAGE_EXTENSIONS[file.type];
    if (!extension) {
        return { url: null, error: 'Formato de imagem não permitido. Use PNG, JPG ou WebP.' };
    }

    if (file.size > 10 * 1024 * 1024) {
        return { url: null, error: 'Cada imagem deve ter no máximo 10 MB.' };
    }

    const path = `${instituicaoId}/${tipo}-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
        .from(INSTITUTION_IMAGE_BUCKET)
        .upload(path, file, {
            contentType: file.type,
            upsert: false,
        });

    if (error) {
        console.error('Failed to upload institution image:', error);
        return { url: null, error: 'Não foi possível enviar a imagem. Tente novamente.' };
    }

    return {
        url: supabase.storage.from(INSTITUTION_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl,
        error: null,
    };
}

export async function uploadUnidadeImage(
    unidadeId: number,
    file: File,
): Promise<{ url: string; error: null } | { url: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { url: null, error: 'O envio de imagens não está configurado no servidor.' };
    }

    const extension = INSTITUTION_IMAGE_EXTENSIONS[file.type];
    if (!extension) {
        return { url: null, error: 'Formato de imagem não permitido. Use PNG, JPG ou WebP.' };
    }

    if (file.size > 10 * 1024 * 1024) {
        return { url: null, error: 'A imagem deve ter no máximo 10 MB.' };
    }

    const path = `${unidadeId}/unidade-logo-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
        .from(INSTITUTION_IMAGE_BUCKET)
        .upload(path, file, {
            contentType: file.type,
            upsert: false,
        });

    if (error) {
        console.error('Failed to upload unit image:', error);
        return { url: null, error: 'Não foi possível enviar a imagem. Tente novamente.' };
    }

    return {
        url: supabase.storage.from(INSTITUTION_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl,
        error: null,
    };
}

export async function deleteUnidadeImage(url: string, unidadeId: number): Promise<void> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) {
        console.error('Cannot remove unit image: Supabase URL is not configured.');
        return;
    }

    let path: string;
    try {
        const baseUrl = new URL(supabaseUrl);
        const imageUrl = new URL(url);
        const publicPath = `${baseUrl.pathname.replace(/\/$/, '')}/storage/v1/object/public/${INSTITUTION_IMAGE_BUCKET}/`;

        if (imageUrl.origin !== baseUrl.origin || !imageUrl.pathname.startsWith(publicPath)) {
            return;
        }

        path = decodeURIComponent(imageUrl.pathname.slice(publicPath.length));
    } catch {
        return;
    }

    if (!new RegExp(`^${unidadeId}/unidade-logo-[0-9a-f-]+\\.(?:jpg|png|webp)$`, 'i').test(path)) {
        return;
    }

    const supabase = createAdminClient();
    if (!supabase) {
        console.error('Cannot remove unit image: Supabase admin client is not configured.');
        return;
    }

    const { error } = await supabase.storage
        .from(INSTITUTION_IMAGE_BUCKET)
        .remove([path]);

    if (error) {
        console.error('Failed to remove replaced unit image:', error);
    }
}

export async function deleteInstituicaoImage(url: string, instituicaoId: number): Promise<void> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) {
        console.error('Cannot remove institution image: Supabase URL is not configured.');
        return;
    }

    let path: string;
    try {
        const baseUrl = new URL(supabaseUrl);
        const imageUrl = new URL(url);
        const publicPath = `${baseUrl.pathname.replace(/\/$/, '')}/storage/v1/object/public/${INSTITUTION_IMAGE_BUCKET}/`;

        if (imageUrl.origin !== baseUrl.origin || !imageUrl.pathname.startsWith(publicPath)) {
            return;
        }

        path = decodeURIComponent(imageUrl.pathname.slice(publicPath.length));
    } catch {
        return;
    }

    if (
        !path.startsWith(`${instituicaoId}/`)
        || !/^\d+\/(?:logo|banner)-[0-9a-f-]+\.(?:jpg|png|webp)$/i.test(path)
    ) {
        return;
    }

    const supabase = createAdminClient();
    if (!supabase) {
        console.error('Cannot remove institution image: Supabase admin client is not configured.');
        return;
    }

    const { error } = await supabase.storage
        .from(INSTITUTION_IMAGE_BUCKET)
        .remove([path]);

    if (error) {
        console.error('Failed to remove replaced institution image:', error);
    }
}

export async function getInstituicaoEditor(
    userId: string,
): Promise<{ data: InstituicaoEditorData; error: null } | { data: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('perfil')
        .select(`
            unidade:unidade!perfil_unidade_id_fkey (
                instituicao:instituicao!unidade_instituicao_id_fkey (
                    id, nome, sigla, logo_url, banner_url, site_oficial
                )
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        console.error('Failed to load institution for editing:', error);
        return { data: null, error: 'Não foi possível carregar os dados da instituição.' };
    }

    const rawUnidade = Array.isArray(data?.unidade) ? data.unidade[0] : data?.unidade;
    const rawInstituicao = Array.isArray(rawUnidade?.instituicao)
        ? rawUnidade.instituicao[0]
        : rawUnidade?.instituicao;
    if (!rawInstituicao) {
        return { data: null, error: 'Não foi possível encontrar a instituição vinculada ao perfil.' };
    }

    const id = Number(rawInstituicao?.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return { data: null, error: 'Não foi possível encontrar a instituição vinculada ao perfil.' };
    }

    return {
        data: {
            id,
            nome: typeof rawInstituicao.nome === 'string' ? rawInstituicao.nome : '',
            sigla: typeof rawInstituicao.sigla === 'string' ? rawInstituicao.sigla : '',
            logoUrl: typeof rawInstituicao.logo_url === 'string' ? rawInstituicao.logo_url : '',
            bannerUrl: typeof rawInstituicao.banner_url === 'string' ? rawInstituicao.banner_url : '',
            siteOficial: typeof rawInstituicao.site_oficial === 'string' ? rawInstituicao.site_oficial : '',
        },
        error: null,
    };
}

export async function updateInstituicaoForUser(
    userId: string,
    instituicao: InstituicaoUpdate,
): Promise<{ error: string | null }> {
    const currentInstitution = await getInstituicaoEditor(userId);
    if (!currentInstitution.data) {
        return { error: currentInstitution.error };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('instituicao')
        .update({
            nome: instituicao.nome,
            sigla: instituicao.sigla || null,
            site_oficial: instituicao.siteOficial || null,
            ...(instituicao.logoUrl !== undefined
                ? { logo_url: instituicao.logoUrl || null }
                : {}),
            ...(instituicao.bannerUrl !== undefined
                ? { banner_url: instituicao.bannerUrl || null }
                : {}),
        })
        .eq('id', currentInstitution.data.id)
        .select('id')
        .maybeSingle();

    if (error) {
        console.error('Failed to update institution:', error);
        return { error: 'Não foi possível salvar as alterações da instituição.' };
    }

    if (!data) {
        return { error: 'A instituição não foi encontrada para atualização.' };
    }

    return { error: null };
}

export async function getUnidadeEditor(
    userId: string,
): Promise<{ data: UnidadeEditorData; error: null } | { data: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('perfil')
        .select(`
            unidade:unidade!perfil_unidade_id_fkey (
                id, nome, cidade, estado, endereco, logo_url
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        console.error('Failed to load unit for editing:', error);
        return { data: null, error: 'Não foi possível carregar os dados da unidade.' };
    }

    const rawUnidade = Array.isArray(data?.unidade) ? data.unidade[0] : data?.unidade;
    const id = Number(rawUnidade?.id);
    if (!rawUnidade || !Number.isSafeInteger(id) || id <= 0) {
        return { data: null, error: 'Não foi possível encontrar a unidade vinculada ao perfil.' };
    }

    const socialChannelsResult = await getUnidadeSocialChannels(id);
    if (!socialChannelsResult.data) {
        return { data: null, error: socialChannelsResult.error };
    }

    return {
        data: {
            id,
            nome: typeof rawUnidade.nome === 'string' ? rawUnidade.nome : '',
            cidade: typeof rawUnidade.cidade === 'string' ? rawUnidade.cidade : '',
            estado: typeof rawUnidade.estado === 'string' ? rawUnidade.estado : '',
            endereco: typeof rawUnidade.endereco === 'string' ? rawUnidade.endereco : '',
            logoUrl: typeof rawUnidade.logo_url === 'string' ? rawUnidade.logo_url : '',
            socialChannels: socialChannelsResult.data,
        },
        error: null,
    };
}

export async function getUnidadeSocialChannels(
    unidadeId: number,
): Promise<{ data: UnidadeSocialChannel[]; error: null } | { data: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('unidade_rede_social')
        .select('id, plataforma, nome, descricao, url, username, tipo')
        .eq('unidade_id', unidadeId)
        .order('ordem')
        .order('id');

    if (error) {
        console.error('Failed to load unit social channels:', error);
        return { data: null, error: 'Não foi possível carregar os canais da unidade.' };
    }

    const parsedChannels = (data ?? []).map(parseUnidadeSocialChannel);
    if (parsedChannels.some((channel) => channel === null)) {
        console.error('Failed to parse unit social channels from the database.');
        return { data: null, error: 'Os canais cadastrados para esta unidade são inválidos.' };
    }

    return {
        data: parsedChannels.filter(
            (channel): channel is UnidadeSocialChannel => channel !== null,
        ),
        error: null,
    };
}

export async function getInstitutionSocialChannels(
    institutionId: number,
): Promise<{ data: UnidadeSocialChannel[]; error: null } | { data: null; error: string }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data: institution, error: institutionError } = await supabase
        .from('instituicao')
        .select('id')
        .eq('id', institutionId)
        .maybeSingle();

    if (institutionError) {
        console.error('Failed to validate institution for social channel listing:', institutionError);
        return { data: null, error: 'Não foi possível verificar a instituição selecionada.' };
    }

    if (!institution) {
        return { data: null, error: 'A instituição selecionada não foi encontrada.' };
    }

    const { data: units, error: unitsError } = await supabase
        .from('unidade')
        .select('id, nome')
        .eq('instituicao_id', institutionId);

    if (unitsError) {
        console.error('Failed to load institution units for social channel listing:', unitsError);
        return { data: null, error: 'Não foi possível carregar as unidades da instituição.' };
    }

    const unitsById = new Map<number, string>(
        (units ?? [])
            .filter((unit) => (
                Number.isSafeInteger(unit.id)
                && unit.id > 0
                && typeof unit.nome === 'string'
                && unit.nome.trim().length > 0
            ))
            .map((unit) => [unit.id, unit.nome.trim()]),
    );
    if (unitsById.size === 0) {
        return { data: [], error: null };
    }

    const { data: channels, error: channelsError } = await supabase
        .from('unidade_rede_social')
        .select('id, unidade_id, plataforma, nome, descricao, url, username, tipo')
        .in('unidade_id', [...unitsById.keys()])
        .order('unidade_id')
        .order('ordem')
        .order('id');

    if (channelsError) {
        console.error('Failed to load institution social channels:', channelsError);
        return { data: null, error: 'Não foi possível carregar os canais da instituição.' };
    }

    type InstitutionSocialChannel = UnidadeSocialChannel & {
        unidade: { id: number; nome: string };
    };
    const parsedChannels: (InstitutionSocialChannel | null)[] = (channels ?? []).map((channel) => {
        const parsedChannel = parseUnidadeSocialChannel(channel);
        const unitId = Number(channel.unidade_id);
        const unitName = unitsById.get(unitId);

        return parsedChannel && unitName
            ? { ...parsedChannel, unidade: { id: unitId, nome: unitName } }
            : null;
    });

    if (parsedChannels.some((channel) => channel === null)) {
        console.error('Failed to parse institution social channels from the database.');
        return { data: null, error: 'Há canais inválidos cadastrados para esta instituição.' };
    }

    return {
        data: parsedChannels.filter(
            (channel): channel is InstitutionSocialChannel => channel !== null,
        ),
        error: null,
    };
}

export type UnidadeDirectoryOption = {
    id: number;
    nome: string;
    cidade: string;
    estado: string;
    logoUrl: string | null;
    instituicaoLogoUrl: string | null;
};

export type GlobalLocationDirectory = {
    instituicoes: {
        id: number;
        nome: string;
        sigla: string | null;
        logoUrl: string | null;
    }[];
    unidades: {
        id: number;
        nome: string;
        instituicaoId: number;
        cidade: string;
        estado: string;
        logoUrl: string | null;
    }[];
};

export async function getGlobalLocationDirectory(): Promise<
    { data: GlobalLocationDirectory; error: null }
    | { data: null; error: string }
> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data: institutions, error: institutionsError } = await supabase
        .from('instituicao')
        .select('id, nome, sigla, logo_url')
        .order('nome');

    if (institutionsError) {
        console.error('Failed to load institutions for global location selection:', institutionsError);
        return { data: null, error: 'Não foi possível carregar as instituições.' };
    }

    const { data: units, error: unitsError } = await supabase
        .from('unidade')
        .select('id, nome, instituicao_id, cidade, estado, logo_url')
        .order('estado')
        .order('cidade')
        .order('nome');

    if (unitsError) {
        console.error('Failed to load units for global location selection:', unitsError);
        return { data: null, error: 'Não foi possível carregar as unidades.' };
    }

    return {
        data: {
            instituicoes: (institutions ?? []).flatMap((institution) => {
                const nome = typeof institution.nome === 'string' ? institution.nome.trim() : '';

                if (!Number.isSafeInteger(institution.id) || institution.id <= 0 || !nome) {
                    return [];
                }

                return [{
                    id: institution.id,
                    nome,
                    sigla: typeof institution.sigla === 'string' ? institution.sigla.trim() || null : null,
                    logoUrl: typeof institution.logo_url === 'string'
                        ? institution.logo_url.trim() || null
                        : null,
                }];
            }),
            unidades: (units ?? []).flatMap((unit) => {
                const nome = typeof unit.nome === 'string' ? unit.nome.trim() : '';
                const cidade = typeof unit.cidade === 'string' ? unit.cidade.trim() : '';
                const estado = typeof unit.estado === 'string' ? unit.estado.trim() : '';

                if (
                    !Number.isSafeInteger(unit.id)
                    || unit.id <= 0
                    || !Number.isSafeInteger(unit.instituicao_id)
                    || unit.instituicao_id <= 0
                    || !nome
                ) {
                    return [];
                }

                return [{
                    id: unit.id,
                    nome,
                    instituicaoId: unit.instituicao_id,
                    cidade,
                    estado,
                    logoUrl: typeof unit.logo_url === 'string' ? unit.logo_url.trim() || null : null,
                }];
            }),
        },
        error: null,
    };
}

export async function getUnidadeDirectory(): Promise<
    { data: UnidadeDirectoryOption[]; error: null }
    | { data: null; error: string }
> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { data: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('unidade')
        .select(`
            id, nome, cidade, estado, logo_url,
            instituicao:instituicao!unidade_instituicao_id_fkey (logo_url)
        `)
        .order('estado')
        .order('cidade')
        .order('nome');

    if (error) {
        console.error('Failed to load unit directory:', error);
        return { data: null, error: 'Não foi possível carregar a lista de unidades.' };
    }

    return {
        data: (data ?? []).flatMap((unidade): UnidadeDirectoryOption[] => {
            const id = unidade.id;
            const nome = typeof unidade.nome === 'string' ? unidade.nome.trim() : '';
            const cidade = typeof unidade.cidade === 'string' ? unidade.cidade.trim() : '';
            const estado = typeof unidade.estado === 'string' ? unidade.estado.trim() : '';
            const rawInstituicao = Array.isArray(unidade.instituicao)
                ? unidade.instituicao[0]
                : unidade.instituicao;
            const instituicaoLogoUrl = typeof rawInstituicao?.logo_url === 'string'
                ? rawInstituicao.logo_url.trim() || null
                : null;
            const logoUrl = typeof unidade.logo_url === 'string'
                ? unidade.logo_url.trim() || null
                : null;

            if (
                !Number.isSafeInteger(id)
                || id <= 0
                || !nome
                || !cidade
                || !estado
            ) {
                return [];
            }

            return [{ id, nome, cidade, estado, logoUrl, instituicaoLogoUrl }];
        }),
        error: null,
    };
}

export async function getUnidadeIdForUser(
    userId: string,
): Promise<{ unidadeId: number; error: null } | { unidadeId: null; error: string | null }> {
    const supabase = createAdminClient();
    if (!supabase) {
        return { unidadeId: null, error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('perfil')
        .select('unidade_id')
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        console.error('Failed to load unit for authenticated user:', error);
        return { unidadeId: null, error: 'Não foi possível carregar a unidade do seu perfil.' };
    }

    const unidadeId = data?.unidade_id;
    if (typeof unidadeId !== 'number' || !Number.isSafeInteger(unidadeId) || unidadeId <= 0) {
        return { unidadeId: null, error: null };
    }

    return { unidadeId, error: null };
}

export async function updateUnidadeSocialChannelsForUser(
    userId: string,
    channels: Omit<UnidadeSocialChannel, 'id'>[],
): Promise<{ error: string | null }> {
    const currentUnit = await getUnidadeEditor(userId);
    if (!currentUnit.data) {
        return { error: currentUnit.error };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { error } = await supabase.rpc('replace_unidade_rede_social', {
        p_unidade_id: currentUnit.data.id,
        p_canais: channels.map((channel, ordem) => ({
            plataforma: channel.platform,
            nome: channel.name,
            descricao: channel.description,
            url: channel.url,
            username: channel.username,
            tipo: channel.type,
            ordem,
        })),
    });

    if (error) {
        console.error('Failed to update unit social channels:', error);
        return { error: 'Não foi possível salvar os canais da unidade.' };
    }

    return { error: null };
}

export async function updateUnidadeForUser(
    userId: string,
    unidade: UnidadeUpdate,
): Promise<{ error: string | null }> {
    const currentUnit = await getUnidadeEditor(userId);
    if (!currentUnit.data) {
        return { error: currentUnit.error };
    }

    const supabase = createAdminClient();
    if (!supabase) {
        return { error: 'Configure o Supabase no ambiente do servidor.' };
    }

    const { data, error } = await supabase
        .from('unidade')
        .update({
            nome: unidade.nome,
            cidade: unidade.cidade || null,
            estado: unidade.estado || null,
            endereco: unidade.endereco || null,
            ...(unidade.logoUrl !== undefined
                ? { logo_url: unidade.logoUrl || null }
                : {}),
        })
        .eq('id', currentUnit.data.id)
        .select('id')
        .maybeSingle();

    if (error) {
        console.error('Failed to update unit:', error);
        return { error: 'Não foi possível salvar as alterações da unidade.' };
    }

    if (!data) {
        return { error: 'A unidade não foi encontrada para atualização.' };
    }

    return { error: null };
}

export type InstituicaoUnidadeSummary = {
    unidade: {
        nome: string | null;
        cidade: string | null;
        estado: string | null;
        endereco: string | null;
        logo_url: string | null;
        instituicao: InstituicaoSummary | null
    } | null;
    instituicao: InstituicaoSummary | null;
};

export async function getUnidadeInstituicao(
    userId: string,
): Promise<InstituicaoUnidadeSummary | null> {
    const supabase = createAdminClient();
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('perfil')
        .select(`
            unidade:unidade!perfil_unidade_id_fkey (
                *,
                instituicao:instituicao!unidade_instituicao_id_fkey (*)
            )
        `)
        .eq('id', userId)
        .maybeSingle();

    if (error || !data) return null;

    const rawunidade = Array.isArray(data.unidade) ? data.unidade[0] ?? null : data.unidade ?? null;
    const unidade = rawunidade
        ? {
            nome: typeof rawunidade.nome === 'string' ? rawunidade.nome : null,
            cidade: typeof rawunidade.cidade === 'string' ? rawunidade.cidade : null,
            estado: typeof rawunidade.estado === 'string' ? rawunidade.estado : null,
            endereco: typeof rawunidade.endereco === 'string' ? rawunidade.endereco : null,
            logo_url: typeof rawunidade.logo_url === 'string' ? rawunidade.logo_url : null,
            instituicao: (() => {
                const rawinstituicao = Array.isArray(rawunidade.instituicao)
                    ? rawunidade.instituicao[0] ?? null
                    : rawunidade.instituicao ?? null;

                return rawinstituicao
                    ? {
                        nome: typeof rawinstituicao.nome === 'string' ? rawinstituicao.nome : null,
                        sigla: typeof rawinstituicao.sigla === 'string' ? rawinstituicao.sigla : null,
                        logo_url: typeof rawinstituicao.logo_url === 'string' ? rawinstituicao.logo_url : null,
                        banner_url: typeof rawinstituicao.banner_url === 'string' ? rawinstituicao.banner_url : null,
                        site_oficial: typeof rawinstituicao.site_oficial === 'string' ? rawinstituicao.site_oficial : null,
                    }
                    : null;
            })(),
        }
        : null;

    const instituicao = unidade?.instituicao ?? null;

    return {
        unidade,
        instituicao,
    };
}