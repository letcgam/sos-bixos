import { useState } from 'react';
import { X } from 'lucide-react';

type DismissibleMessageProps = Readonly<{
    message: string;
    role: 'alert' | 'status';
    className: string;
}>;

export default function DismissibleMessage({ message, role, className }: DismissibleMessageProps) {
    const [dismissedMessage, setDismissedMessage] = useState<string | null>(null);

    if (dismissedMessage === message) return null;

    return (
        <div role={role} className={`flex items-start justify-between gap-3 ${className}`}>
            <span>{message}</span>
            <button
                type="button"
                aria-label="Fechar mensagem"
                onClick={() => setDismissedMessage(message)}
                className="shrink-0 rounded p-1 transition hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-current dark:hover:bg-white/10"
            >
                <X aria-hidden="true" className="h-4 w-4" />
            </button>
        </div>
    );
}
