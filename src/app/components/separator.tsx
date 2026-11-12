type SeparatorProps = {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
    className?: string;
};

export function Separator({
    orientation = 'horizontal',
    decorative = false,
    className = '',
}: SeparatorProps) {
    const orientationStyle = orientation === 'horizontal'
        ? 'h-px w-full'
        : 'h-full w-px self-stretch';

    return (
        <div
            role={decorative ? 'none' : 'separator'}
            aria-orientation={decorative ? undefined : orientation}
            aria-hidden={decorative || undefined}
            className={`shrink-0 bg-slate-200 dark:bg-slate-700 ${orientationStyle} ${className}`}
        />
    );
}
