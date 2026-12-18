'use client';

import { useActionState, useEffect, useState, type FormEvent } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    BabyIcon,
    Check,
    GraduationCap,
    Pencil,
    Save,
    UsersRound,
    Minus,
    Plus,
    UserRoundX,
    X,
} from 'lucide-react';
import { manageAdoptionRegistrationAction } from '@/app/actions/adocao';
import { Button } from '@/app/components/button';
import { Input } from '@/app/components/input';
import { Select } from '@/app/components/select';
import {
    ADOPTION_CAPACITY_LIMIT,
    ADOPTION_INTERESTS,
    ADOPTION_SHIFTS,
    ADOPTION_UNLIMITED_CAPACITY_LABEL,
    type AdoptionRole,
} from '@/lib/adocao';
import type {
    AdoptionRegistration,
    StudentSignupOptions,
} from '@/lib/supabase-admin';
import DismissibleMessage from '@/app/components/dismissable-message';

const steps = ['Participação', 'Preferências', 'Revisão'];

type Props = Readonly<{
    options: StudentSignupOptions;
    profileLocation: { unidadeId: number; cursoId: number };
    registration: AdoptionRegistration | null;
    activeAdoptionsCount: number;
    showSaveSuccess: boolean;
}>;

function getInitialLocation(
    options: StudentSignupOptions,
    profileLocation: Props['profileLocation'],
    registration: AdoptionRegistration | null,
) {
    const unidadeId = registration?.unidadeId ?? profileLocation.unidadeId;
    const unidade = options.unidades.find((item) => item.id === unidadeId);
    const cursos = options.cursos.filter((item) => item.unidadeId === unidadeId);
    const preferredCourseId = registration?.cursoId ?? profileLocation.cursoId;
    const cursoId = cursos.some((item) => item.id === preferredCourseId)
        ? preferredCourseId
        : cursos[0]?.id ?? '';

    return {
        instituicaoId: unidade?.instituicaoId ?? '',
        unidadeId: unidade?.id ?? '',
        cursoId,
    };
}

function displayLabel(
    options: { value: string; label: string }[],
    value: string,
    fallback: string,
) {
    return options.find((option) => option.value === value)?.label ?? fallback;
}

function parseOtherInterests(value: string) {
    return value.split(',').map((interest) => interest.trim()).filter(Boolean);
}

export function AdoptionRegistrationForm({
    options,
    profileLocation,
    registration,
    activeAdoptionsCount,
    showSaveSuccess,
}: Props) {
    const [state, formAction, isPending] = useActionState(
        manageAdoptionRegistrationAction,
        null,
    );
    const [step, setStep] = useState(0);
    const [isEditing, setIsEditing] = useState(!registration?.ativo);
    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    const isCancelledRegistration = registration !== null && !registration.ativo;
    const editableRegistration = registration?.ativo ? registration : null;
    const initialLocation = isCancelledRegistration
        ? { instituicaoId: '', unidadeId: '', cursoId: '' }
        : getInitialLocation(options, profileLocation, editableRegistration);
    const [papel, setPapel] = useState<AdoptionRole | ''>(editableRegistration?.papel ?? '');
    const [instituicaoId, setInstituicaoId] = useState(
        String(initialLocation.instituicaoId || ''),
    );
    const [unidadeId, setUnidadeId] = useState(String(initialLocation.unidadeId || ''));
    const [cursoId, setCursoId] = useState(String(initialLocation.cursoId || ''));
    const [turno, setTurno] = useState(editableRegistration?.turno ?? '');
    const [interesses, setInteresses] = useState<string[]>(editableRegistration?.interesses ?? []);
    const [outrosInteresses, setOutrosInteresses] = useState(
        editableRegistration?.outrosInteresses ?? '',
    );
    const [newOtherInterest, setNewOtherInterest] = useState('');
    const [otherInterestError, setOtherInterestError] = useState<string | null>(null);
    const [resumo, setResumo] = useState(editableRegistration?.resumo ?? '');
    const [capacidade, setCapacidade] = useState(() => {
        const savedCapacity = editableRegistration?.capacidadeCalouros;
        return editableRegistration?.papel === 'veterano'
            && (savedCapacity === null || (savedCapacity ?? 0) > ADOPTION_CAPACITY_LIMIT)
            ? ADOPTION_UNLIMITED_CAPACITY_LABEL
            : String(savedCapacity ?? 1);
    });
    const otherInterestTags = parseOtherInterests(outrosInteresses);

    function addOtherInterests() {
        const newTags = parseOtherInterests(newOtherInterest);
        if (newTags.length === 0) return;

        const nextTags = [...otherInterestTags];
        for (const tag of newTags) {
            if (nextTags.some((existingTag) => existingTag.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
                continue;
            }

            const candidateTags = [...nextTags, tag];
            if (candidateTags.join(', ').length > 300) {
                setOtherInterestError('Os outros interesses podem ter até 300 caracteres no total.');
                return;
            }
            nextTags.push(tag);
        }

        setOutrosInteresses(nextTags.join(', '));
        setNewOtherInterest('');
        setOtherInterestError(null);
    }

    function removeOtherInterest(tagToRemove: string) {
        setOutrosInteresses(otherInterestTags
            .filter((tag) => tag !== tagToRemove)
            .join(', '));
        setOtherInterestError(null);
    }

    function atualizarCapacidade(
        value: string,
        adjustment: 'input' | 'increment' | 'decrement' = 'input',
    ) {
        if (value === ADOPTION_UNLIMITED_CAPACITY_LABEL && adjustment !== 'input') {
            setCapacidade(adjustment === 'decrement'
                ? String(ADOPTION_CAPACITY_LIMIT)
                : ADOPTION_UNLIMITED_CAPACITY_LABEL);
            return;
        }

        if (!/^\d+$/.test(value)) {
            setCapacidade('1');
            return;
        }

        const numericValue = Number(value);
        const adjustedValue = adjustment === 'increment'
            ? numericValue + 1
            : adjustment === 'decrement'
                ? numericValue - 1
                : numericValue;

        setCapacidade(adjustedValue > ADOPTION_CAPACITY_LIMIT
            ? ADOPTION_UNLIMITED_CAPACITY_LABEL
            : String(Math.max(adjustedValue, 1)));
    }
    const [stepError, setStepError] = useState<string | null>(null);

    const unidades = options.unidades.filter(
        (unidade) => String(unidade.instituicaoId) === instituicaoId,
    );
    const cursos = options.cursos.filter(
        (curso) => String(curso.unidadeId) === unidadeId,
    );
    const instituicaoOptions = options.instituicoes.map((instituicao) => ({
        value: String(instituicao.id),
        label: instituicao.nome,
    }));
    const unidadeOptions = unidades.map((unidade) => ({
        value: String(unidade.id),
        label: unidade.nome,
    }));
    const cursoOptions = cursos.map((curso) => ({
        value: String(curso.id),
        label: curso.nome,
    }));
    const turnoOptions = ADOPTION_SHIFTS.map((shift) => ({
        value: shift.value,
        label: shift.label,
    }));
    const isActive = registration?.ativo ?? false;
    const hasRegistration = Boolean(registration);
    const registeredUnit = editableRegistration
        ? options.unidades.find((item) => item.id === editableRegistration.unidadeId)
        : undefined;
    const registeredInstitution = registeredUnit
        ? options.instituicoes.find((item) => item.id === registeredUnit.instituicaoId)
        : undefined;
    const registeredCourse = editableRegistration
        ? options.cursos.find((item) => item.id === editableRegistration.cursoId)
        : undefined;

    useEffect(() => {
        if (!isCancelDialogOpen) return;

        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape' && !isPending) {
                setIsCancelDialogOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.documentElement.style.overflow = previousOverflow;
        };
    }, [isCancelDialogOpen, isPending]);

    function advance() {
        if (step === 0 && !papel) {
            setStepError('Escolha se deseja participar como calouro ou veterano.');
            return;
        }
        const numericCapacity = Number(capacidade);
        const hasValidCapacity = capacidade === ADOPTION_UNLIMITED_CAPACITY_LABEL
            || (Number.isSafeInteger(numericCapacity)
                && numericCapacity >= 1
                && numericCapacity <= ADOPTION_CAPACITY_LIMIT);
        if (
            step === 1
            && (!instituicaoId || !unidadeId || !cursoId || !turno
                || (papel === 'veterano'
                    && (!capacidade
                        || !hasValidCapacity)))
        ) {
            setStepError(papel === 'veterano' && !capacidade
                ? 'Informe quantos calouros você pode acompanhar.'
                : 'Confira instituição, unidade, curso, turno e capacidade de acompanhamento.');
            return;
        }
        setStepError(null);
        setStep((currentStep) => Math.min(currentStep + 1, steps.length - 1));
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        if (step < steps.length - 1) {
            event.preventDefault();
            advance();
        }
    }

    function toggleInterest(interest: string, checked: boolean) {
        setInteresses((current) => checked
            ? [...current, interest]
            : current.filter((item) => item !== interest));
    }

    return (
        <div className="mt-8">
            {editableRegistration && !isEditing && (
                <section aria-labelledby="adocao-registration-summary">
                    {showSaveSuccess && (
                        <DismissibleMessage
                            role="status"
                            message="Inscrição realizada! Você pode atualizar os dados quando quiser."
                            className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                        />
                    )}
                    <dl className="mt-5 space-y-4 rounded-2xl border-3 border-slate-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="border-b-4 border-dotted border-slate-200 dark:border-neutral-600 pb-3">
                            <h2 id="adocao-registration-summary" className="text-xl font-semibold">
                                Seus dados cadastrados
                            </h2>
                            <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">
                                Sua inscrição está ativa.
                            </p>
                        </div>
                        <div>
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Participação</dt>
                            <dd className="mt-1 font-medium">
                                {editableRegistration.papel === 'veterano' ? 'Veterano' : 'Calouro'}
                            </dd>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Instituição</dt>
                                <dd className="mt-1 font-medium">{registeredInstitution?.nome ?? 'Não encontrada'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Unidade</dt>
                                <dd className="mt-1 font-medium">{registeredUnit?.nome ?? 'Não encontrada'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Curso</dt>
                                <dd className="mt-1 font-medium">{registeredCourse?.nome ?? 'Não encontrado'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Turno</dt>
                                <dd className="mt-1 font-medium">
                                    {ADOPTION_SHIFTS.find((shift) => shift.value === editableRegistration.turno)?.label
                                        ?? 'Não informado'}
                                </dd>
                            </div>
                        </div>
                        {(editableRegistration.interesses.length > 0
                            || parseOtherInterests(editableRegistration.outrosInteresses).length > 0) && (
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Interesses</dt>
                                <dd className="mt-1 font-medium">
                                    {[
                                        ...editableRegistration.interesses,
                                        ...parseOtherInterests(editableRegistration.outrosInteresses),
                                    ]
                                        .join(', ')}
                                </dd>
                            </div>
                        )}
                        {editableRegistration.resumo && (
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Apresentação</dt>
                                <dd className="mt-1 whitespace-pre-wrap text-sm">{editableRegistration.resumo}</dd>
                            </div>
                        )}
                        {editableRegistration.papel === 'veterano' && (
                            <div className="border-t-4 border-dotted border-slate-200 dark:border-neutral-600 pt-5">
                                <h2 id="adocao-registration-summary" className="text-xl font-semibold mb-4">
                                    Meus acompanhamentos
                                </h2>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Vagas de acompanhamento</dt>
                                        <dd className="mt-1 font-medium">
                                            {editableRegistration.capacidadeCalouros === null
                                                || editableRegistration.capacidadeCalouros > ADOPTION_CAPACITY_LIMIT
                                                ? ADOPTION_UNLIMITED_CAPACITY_LABEL
                                                : editableRegistration.capacidadeCalouros ?? 0}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Calouros adotados</dt>
                                        <dd className="mt-1 font-medium">{activeAdoptionsCount}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Vagas disponíveis</dt>
                                        <dd className="mt-1 font-medium">
                                            {editableRegistration.capacidadeCalouros === null
                                                || editableRegistration.capacidadeCalouros > ADOPTION_CAPACITY_LIMIT
                                                ? ADOPTION_UNLIMITED_CAPACITY_LABEL
                                                : Math.max(
                                                    (editableRegistration.capacidadeCalouros ?? 0) - activeAdoptionsCount,
                                                    0,
                                                )}
                                        </dd>
                                    </div>
                                </div>
                            </div>
                        )}
                    </dl>

                    {state?.error && (
                        <DismissibleMessage
                            role="alert"
                            message={state.error}
                            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                        />
                    )}

                    <div className="flex gap-2 mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            icon={UserRoundX}
                            disabled={isPending}
                            onClick={() => setIsCancelDialogOpen(true)}
                        >
                            Cancelar inscrição
                        </Button>
                        <Button
                            type="button"
                            icon={Pencil}
                            size="sm"
                            onClick={() => setIsEditing(true)}
                        >
                            Editar dados
                        </Button>
                    </div>
                </section>
            )}
            <div hidden={Boolean(editableRegistration && !isEditing)}>
            {isCancelledRegistration && (
                <DismissibleMessage
                    role="status"
                    message="Sua inscrição anterior foi cancelada. Os dados anteriores não foram preenchidos."
                    className="mb-6 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-300"
                />
            )}

            <ol aria-label="Etapas da inscrição" className="mb-8 grid grid-cols-3">
                {steps.map((label, index) => {
                    const complete = index < step;
                    const current = index === step;
                    return (
                        <li key={label} className="relative flex flex-col items-center text-center">
                            {index > 0 && (
                                <span
                                    aria-hidden="true"
                                    className={`absolute right-1/2 top-4 h-0.5 w-full ${
                                        complete || current ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-neutral-700'
                                    }`}
                                />
                            )}
                            <span
                                aria-current={current ? 'step' : undefined}
                                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold ${
                                    complete || current
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-300 bg-white text-slate-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-400'
                                }`}
                            >
                                {complete ? <Check aria-hidden="true" className="h-4 w-4" /> : index + 1}
                            </span>
                            <span className={`mt-2 text-xs font-medium sm:text-sm ${
                                current ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'
                            }`}>
                                {label}
                            </span>
                        </li>
                    );
                })}
            </ol>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <input type="hidden" name="papel" value={papel} />
                <input type="hidden" name="intent" value="save" />

                <section hidden={step !== 0} aria-labelledby="adocao-step-participation">
                    <h2 id="adocao-step-participation" className="text-xl font-semibold">
                        Como você quer participar?
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Você pode se inscrever em uma das modalidades do programa.
                    </p>
                    <div className="mt-5 grid gap-4 grid-cols-2">
                        <button
                            type="button"
                            aria-pressed={papel === 'calouro'}
                            disabled={isPending}
                            onClick={() => {
                                setPapel('calouro');
                                setStepError(null);
                            }}
                            className={`rounded-2xl border p-2 py-4 sm:p-5 text-center transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                papel === 'calouro'
                                    ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-950/40'
                                    : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-neutral-700 dark:bg-neutral-900'
                            }`}
                        >
                            <BabyIcon aria-hidden="true" className="mb-3 mx-auto text-indigo-600 dark:text-indigo-400" size={35} />
                            <span className="block font-semibold">Sou calouro</span>
                            <span className="mt-1 block text-sm leading-5 text-slate-600 dark:text-slate-400">
                                Quero encontrar um veterano que possa me acompanhar.
                            </span>
                        </button>
                        <button
                            type="button"
                            aria-pressed={papel === 'veterano'}
                            disabled={isPending}
                            onClick={() => {
                                setPapel('veterano');
                                setStepError(null);
                            }}
                            className={`rounded-2xl border p-2 py-4 sm:p-5 text-center transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                papel === 'veterano'
                                    ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-950/40'
                                    : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-neutral-700 dark:bg-neutral-900'
                            }`}
                        >
                            <GraduationCap aria-hidden="true" className="mb-3 mx-auto text-indigo-600 dark:text-indigo-400" size={35} />
                            <span className="block font-semibold">Sou veterano</span>
                            <span className="mt-1 block text-sm leading-5 text-slate-600 dark:text-slate-400">
                                Quero acolher calouros e informar quantos posso acompanhar.
                            </span>
                        </button>
                    </div>
                </section>

                <section hidden={step !== 1} aria-labelledby="adocao-step-preferences">
                    <h2 id="adocao-step-preferences" className="text-xl font-semibold">
                        Suas informações e preferências
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Os dados acadêmicos começam preenchidos com seu perfil. Alterações aqui
                        valem somente para esta inscrição.
                    </p>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <Select
                            label="Instituição"
                            name="instituicaoId"
                            value={instituicaoId}
                            options={instituicaoOptions}
                            onChange={(value) => {
                                setInstituicaoId(value ?? '');
                                setUnidadeId('');
                                setCursoId('');
                            }}
                            placeholder="Selecione sua instituição"
                            required
                        />
                        <Select
                            label="Unidade"
                            name="unidadeId"
                            value={unidadeId}
                            options={unidadeOptions}
                            onChange={(value) => {
                                setUnidadeId(value ?? '');
                                const nextCourses = options.cursos.filter(
                                    (course) => String(course.unidadeId) === value,
                                );
                                setCursoId(String(nextCourses[0]?.id ?? ''));
                            }}
                            isDisabled={!instituicaoId}
                            placeholder="Selecione sua unidade"
                            required
                        />
                        <Select
                            label="Curso"
                            name="cursoId"
                            value={cursoId}
                            options={cursoOptions}
                            onChange={(value) => setCursoId(value ?? '')}
                            isDisabled={!unidadeId || cursos.length === 0}
                            placeholder="Selecione seu curso"
                            noOptionsMessage="Não há cursos cadastrados para esta unidade."
                            required
                        />
                        <Select
                            label="Turno"
                            name="turno"
                            value={turno}
                            options={turnoOptions}
                            onChange={(value) => setTurno(value ?? '')}
                            placeholder="Selecione seu turno"
                            required
                        />

                        {papel === 'veterano' && (
                            <div>
                                <label
                                    htmlFor="capacidadeCalouros"
                                    className="text-sm font-medium select-none"
                                >
                                    Quantos calouros você pode acompanhar?
                                </label>
                                <div className="flex gap-2 py-2">
                                    <Button variant="outline" className="min-h-10 min-w-10 p-0" onClick={(e) => {
                                        e.preventDefault()
                                        atualizarCapacidade(capacidade, 'decrement');
                                    }}>
                                        <Minus/>
                                    </Button>
                                    <Input
                                        id="capacidadeCalouros"
                                        name="capacidadeCalouros"
                                        className="text-center"
                                        inputMode="numeric"
                                        min={1}
                                        step={1}
                                        value={capacidade}
                                        onChange={(event) => atualizarCapacidade(event.target.value)}
                                        required
                                    />
                                    <Button variant="outline" className="min-h-10 min-w-10 p-0" onClick={(e) => {
                                        e.preventDefault()
                                        atualizarCapacidade(capacidade, 'increment')
                                    }}>
                                        <Plus/>
                                    </Button>
                                </div>
                                <p className="text-xs text-slate-500">Você poderá atualizar essa quantidade depois.</p>
                            </div>
                        )}
                    </div>

                    <fieldset className="mt-6">
                        <legend className="text-sm font-medium">Interesses (opcional)</legend>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Interesses em comum ajudam a ordenar as sugestões.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {ADOPTION_INTERESTS.map((interest) => {
                                const checked = interesses.includes(interest);
                                return (
                                    <label
                                        key={interest}
                                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition ${
                                            checked
                                                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200'
                                                : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-300'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            name="interesses"
                                            value={interest}
                                            checked={checked}
                                            disabled={isPending}
                                            onChange={(event) => toggleInterest(interest, event.target.checked)}
                                            className="sr-only"
                                        />
                                        {interest}
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className="mt-5 grid gap-5">
                        <div className="space-y-3">
                            <input
                                type="hidden"
                                name="outrosInteresses"
                                value={otherInterestTags.join(', ')}
                            />
                            {otherInterestTags.length > 0 && (
                                <div
                                    role="list"
                                    aria-label="Outros interesses adicionados"
                                    className="flex flex-wrap gap-2"
                                >
                                    {otherInterestTags.map((tag) => (
                                        <span
                                            key={tag}
                                            role="listitem"
                                            className="inline-flex items-center gap-1 rounded-full border border-indigo-500 bg-indigo-50 px-3 py-1.5 text-sm text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
                                        >
                                            {tag}
                                            <button
                                                type="button"
                                                aria-label={`Remover interesse ${tag}`}
                                                disabled={isPending}
                                                onClick={() => removeOtherInterest(tag)}
                                                className="rounded-full p-0.5 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:bg-indigo-900"
                                            >
                                                <X aria-hidden="true" className="h-3.5 w-3.5" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                            <div>
                                <label
                                    htmlFor="newOtherInterest"
                                    className="text-sm font-medium select-none"
                                >
                                    Outros interesses
                                </label>
                                <div className="flex gap-2 my-1">
                                    <Input
                                        id="newOtherInterest"
                                        name="newOtherInterest"
                                        value={newOtherInterest}
                                        onChange={(event) => {
                                            setNewOtherInterest(event.target.value);
                                            setOtherInterestError(null);
                                        }}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter') {
                                                event.preventDefault();
                                                addOtherInterests();
                                            }
                                        }}
                                        maxLength={300}
                                        disabled={isPending}
                                        error={otherInterestError ?? undefined}
                                        placeholder="Ex.: fotografia, astronomia"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        icon={Plus}
                                        disabled={isPending || !newOtherInterest.trim()}
                                        onClick={addOtherInterests}
                                        className="h-10"
                                    >
                                    </Button>
                                </div>
                                <p className="text-xs text-slate-500 flex">
                                    {otherInterestError
                                        ? undefined
                                        : <>Pressione Enter ou clique em <Plus size={14}/> para adicionar. Até 300 caracteres no total.</>
                                    }
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="adocao-resumo" className="text-sm font-medium">
                                Apresentação pessoal
                            </label>
                            <textarea
                                id="adocao-resumo"
                                name="resumo"
                                value={resumo}
                                onChange={(event) => setResumo(event.target.value)}
                                maxLength={500}
                                rows={4}
                                placeholder="Conte um pouco sobre você e o que espera dessa experiência."
                                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-neutral-900 dark:text-slate-100"
                            />
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Até 500 caracteres.                                 {papel === 'veterano'
                                    ? 'Seu resumo poderá ser exibido aos calouros nas sugestões.'
                                    : 'Seu resumo poderá ser compartilhado com seu veterano após o pareamento.'}
                            </p>
                        </div>
                    </div>
                </section>

                <section hidden={step !== 2} aria-labelledby="adocao-step-review">
                    <h2 id="adocao-step-review" className="text-xl font-semibold">
                        Revise sua inscrição
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {isActive
                            ? 'Revise e confirme as alterações. Sua inscrição atual continua ativa até a confirmação.'
                            : 'Sua inscrição ficará ativa assim que você confirmar. Você poderá editar ou cancelar depois.'}
                    </p>

                    <dl className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900">
                        <div>
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Participação</dt>
                            <dd className="mt-1 font-medium">{papel === 'veterano' ? 'Veterano' : 'Calouro'}</dd>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Instituição</dt>
                                <dd className="mt-1 font-medium">
                                    {displayLabel(instituicaoOptions, instituicaoId, 'Não selecionada')}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Unidade</dt>
                                <dd className="mt-1 font-medium">
                                    {displayLabel(unidadeOptions, unidadeId, 'Não selecionada')}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Curso</dt>
                                <dd className="mt-1 font-medium">
                                    {displayLabel(cursoOptions, cursoId, 'Não selecionado')}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Turno</dt>
                                <dd className="mt-1 font-medium">
                                    {displayLabel(turnoOptions, turno, 'Não selecionado')}
                                </dd>
                            </div>
                        </div>
                        {papel === 'veterano' && (
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Vagas de acompanhamento</dt>
                                <dd className="mt-1 font-medium">{capacidade || 'Não informado'}</dd>
                            </div>
                        )}
                        {(interesses.length > 0 || otherInterestTags.length > 0) && (
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Interesses</dt>
                                <dd className="mt-1 font-medium">
                                    {[...interesses, ...otherInterestTags].join(', ')}
                                </dd>
                            </div>
                        )}
                        {resumo && (
                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Apresentação</dt>
                                <dd className="mt-1 whitespace-pre-wrap text-sm">{resumo}</dd>
                            </div>
                        )}
                    </dl>

                </section>

                {stepError && step < steps.length - 1 && (
                    <DismissibleMessage
                        role="alert"
                        message={stepError}
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    />
                )}
                {state?.error && (
                    <DismissibleMessage
                        role="alert"
                        message={state.error}
                        className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                    />
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                    {step > 0 ? (
                        <Button
                            type="button"
                            variant="ghost"
                            icon={ArrowLeft}
                            disabled={isPending}
                            onClick={() => setStep((currentStep) => currentStep - 1)}
                        >
                            Voltar
                        </Button>
                    ) : <span />}

                    {step < steps.length - 1 ? (
                        <Button
                            type="button"
                            icon={ArrowRight}
                            iconPosition="right"
                            disabled={isPending}
                            onClick={(event) => {
                                event.preventDefault();
                                advance();
                            }}
                        >
                            Continuar
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            formAction={formAction}
                            icon={hasRegistration ? Save : UsersRound}
                            iconPosition="right"
                            disabled={isPending || !papel}
                        >
                            {isPending
                                ? 'Salvando...'
                                : isActive
                                    ? 'Atualizar inscrição'
                                    : 'Confirmar inscrição'}
                        </Button>
                    )}
                </div>
            </form>

            {step === 2 && hasRegistration && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <p className={`text-sm font-medium ${
                        isActive
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-400'
                    }`}>
                        {isActive
                            ? 'Sua inscrição atual está ativa. As alterações ainda não foram salvas.'
                            : 'Sua inscrição está cancelada.'}
                    </p>
                    {isActive && (
                        <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            disabled={isPending}
                            onClick={() => setIsCancelDialogOpen(true)}
                        >
                            Cancelar inscrição
                        </Button>
                    )}
                </div>
            )}
            </div>
            {isCancelDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Fechar confirmação de cancelamento"
                        disabled={isPending}
                        onClick={() => setIsCancelDialogOpen(false)}
                        className="absolute inset-0 cursor-default bg-slate-950/50 backdrop-blur-xs"
                    />
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-adoption-title"
                        aria-describedby="cancel-adoption-description"
                        className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
                    >
                        <h2 id="cancel-adoption-title" className="text-xl font-semibold flex gap-3">
                            <UserRoundX/>
                            Cancelar inscrição?
                        </h2>
                        <p id="cancel-adoption-description" className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                            Tem certeza de que deseja cancelar sua inscrição no programa? Você poderá se inscrever novamente depois.
                        </p>
                        {state?.intent === 'cancel' && state.error && (
                            <DismissibleMessage
                                role="alert"
                                message={state.error}
                                className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                            />
                        )}
                        <form action={formAction} className="mt-6 flex justify-end gap-3">
                            <input type="hidden" name="intent" value="cancel" />
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isPending}
                                onClick={() => setIsCancelDialogOpen(false)}
                            >
                                Manter inscrição
                            </Button>
                            <Button
                                type="submit"
                                variant="danger"
                                disabled={isPending}
                            >
                                {isPending ? 'Cancelando...' : 'Confirmar cancelamento'}
                            </Button>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}
