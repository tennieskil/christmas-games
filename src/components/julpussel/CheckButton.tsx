export interface CheckProps {
    /** Seconds left of the lockout after a wrong answer. */
    lockLeft: number;
    onAnswer: (correct: boolean) => void;
}

interface Props extends CheckProps {
    ready: boolean;
    hint: string;
    isCorrect: () => boolean;
}

export default function CheckButton({ ready, hint, isCorrect, lockLeft, onAnswer }: Props) {
    const locked = lockLeft > 0;
    return (
        <div className="w-full text-center">
            {locked && (
                <p role="alert" className="mb-3 font-bold text-primary bg-white rounded-xl p-3">
                    Det stämmer inte. Ni får försöka igen om {lockLeft} s.
                </p>
            )}
            <button
                onClick={() => onAnswer(isCorrect())}
                disabled={!ready || locked}
                className="btn-primary text-xl py-4 w-full disabled:opacity-50 disabled:pointer-events-none"
            >
                Kontrollera svaret 🔔
            </button>
            {!ready && <p className="mt-2 text-sm">{hint}</p>}
        </div>
    );
}
