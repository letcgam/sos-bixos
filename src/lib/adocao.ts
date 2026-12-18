export const ADOPTION_ROLES = ['calouro', 'veterano'] as const;
export type AdoptionRole = typeof ADOPTION_ROLES[number];

export const ADOPTION_CAPACITY_LIMIT = 10;
export const ADOPTION_UNLIMITED_CAPACITY_LABEL = 'Sem limite';

export const ADOPTION_SHIFTS = [
    { value: 'matutino', label: 'Manhã' },
    { value: 'vespertino', label: 'Tarde' },
    { value: 'noturno', label: 'Noite' },
    { value: 'integral', label: 'Integral' },
    { value: 'sem_preferencia', label: 'Sem preferência' },
] as const;
export type AdoptionShift = typeof ADOPTION_SHIFTS[number]['value'];

export const ADOPTION_INTERESTS = [
    'Artes e cultura',
    'Comida e culinária',
    'Esportes e atividades físicas',
    'Filmes e séries',
    'Jogos',
    'Leitura',
    'Música',
    'Natureza',
    'Tecnologia',
    'Viagens',
] as const;

export function isAdoptionRole(value: unknown): value is AdoptionRole {
    return typeof value === 'string'
        && ADOPTION_ROLES.includes(value as AdoptionRole);
}

export function isAdoptionShift(value: unknown): value is AdoptionShift {
    return typeof value === 'string'
        && ADOPTION_SHIFTS.some((shift) => shift.value === value);
}
