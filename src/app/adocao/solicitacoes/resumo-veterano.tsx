'use client';

import { useEffect, useId, useRef, useState } from 'react';

type ResumoVeteranoProps = {
    resumo: string;
    limitado: boolean;
};

export function ResumoVeterano({ resumo, limitado }: ResumoVeteranoProps) {
    const [expandido, setExpandido] = useState(false);
    const [temMais, setTemMais] = useState(false);
    const resumoId = useId();
    const resumoRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        const elemento = resumoRef.current;
        if (!elemento || !limitado) {
            setTemMais(false);
            return;
        }

        const medirResumo = () => {
            if (!expandido) {
                setTemMais(elemento.scrollHeight > elemento.clientHeight);
            }
        };

        medirResumo();

        const observer = new ResizeObserver(medirResumo);
        observer.observe(elemento);

        return () => observer.disconnect();
    }, [expandido, limitado, resumo]);

    return (
        <div className="mt-4">
            <p
                id={resumoId}
                ref={resumoRef}
                className={`whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300 ${
                    limitado && !expandido ? 'line-clamp-3' : ''
                }`}
            >
                {resumo}
            </p>
            {temMais && (
                <button
                    type="button"
                    aria-controls={resumoId}
                    aria-expanded={expandido}
                    className="default-link text-sm leading-6"
                    onClick={() => setExpandido((atual) => !atual)}
                >
                    Ver {expandido ? 'menos' : 'mais'}
                </button>
            )}
        </div>
    );
}
