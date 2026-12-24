"use client";

import { emojiQuiz } from "@/data/emojis";
import Link from "next/link";

export default function EmojiSolutionsPage() {
    return (
        <div className="max-w-4xl mx-auto p-8">
            <div className="mb-12 text-center">
                <h1 className="text-5xl md:text-7xl font-bold mb-4">
                    📜 Värdvy: Facit Julquiz
                </h1>
                <p className="text-xl">
                    Här är alla svar för emoji-quizet.
                </p>
            </div>

            <div className="flex flex-col gap-11 mb-16">
                {emojiQuiz.map((q) => (
                    <div key={q.id} className="julkort p-6 flex flex-wrap items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-lg font-bold text-foreground">
                                {q.id}
                            </div>
                            <div className="text-4xl">{q.emojis}</div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold">{q.answer}</p>
                            {q.description && (
                                <p className="text-sm text-ink/75 italic mt-1">{q.description}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="text-center pb-20">
                <Link href="/" className="hover:text-accent transition-colors">
                    ← Tillbaka till start
                </Link>
            </div>
        </div>
    );
}
