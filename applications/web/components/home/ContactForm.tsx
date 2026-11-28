'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LuCheck, LuChevronRight, LuCircleAlert, LuLoaderCircle, LuSend } from 'react-icons/lu';

const MESSAGE_MAX = 1000;

const contactSchema = z.object({
    name: z.string().trim().min(2, 'O nome precisa ter pelo menos 2 caracteres').max(100, 'O nome pode ter no máximo 100 caracteres'),
    email: z.string().trim().email('Digite um e-mail válido').max(100, 'O e-mail pode ter no máximo 100 caracteres'),
    message: z
        .string()
        .trim()
        .min(10, 'Sua mensagem deve ter pelo menos 10 caracteres')
        .max(MESSAGE_MAX, `Sua mensagem pode ter no máximo ${MESSAGE_MAX} caracteres`),
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactFormProps {
    email: string;
}

const pipeline = ['API Go', 'Redis · Asynq', 'Worker Go', 'Discord + Telegram'];

const fieldClass = (invalid: boolean) =>
    `w-full rounded-xl border bg-bg/60 px-4 text-[15px] text-fg outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-subtle focus:ring-4 ${
        invalid
            ? 'border-rose focus:border-rose focus:ring-rose/15'
            : 'border-line-strong focus:border-accent-text focus:ring-accent-text/15'
    }`;

const labelClass = 'mb-2 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-subtle uppercase';

export default function ContactForm({ email }: ContactFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm<ContactFormData>({
        resolver: zodResolver(contactSchema),
        defaultValues: { name: '', email: '', message: '' },
    });

    const messageLength = useWatch({ control, name: 'message' })?.length ?? 0;

    const onSubmit = async (data: ContactFormData) => {
        setIsLoading(true);
        setSubmitError(null);

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;

            const response = await fetch(`${apiUrl}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.status === 429) {
                setSubmitError(`Você atingiu o limite de 3 mensagens por hora. Tente mais tarde ou escreva direto para ${email}.`);
                return;
            }

            if (response.status === 400 || response.status === 422) {
                setSubmitError('Não consegui validar os dados enviados. Confira os campos e tente novamente.');
                return;
            }

            if (!response.ok) throw new Error('Falha ao enviar');

            setSent(true);
            reset();
        } catch (error) {
            console.error(error);
            setSubmitError('Ocorreu um erro ao enviar. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="card relative w-full overflow-hidden">
            <div className="flex h-11 items-center justify-between border-b border-line px-5 font-mono text-[11px] text-subtle">
                <span className="flex items-center gap-2">
                    <span className="rounded bg-accent-text/15 px-1.5 py-0.5 font-semibold text-accent-text">POST</span>
                    /v1/contact
                </span>
                <span className="flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${sent ? 'bg-accent-text' : isLoading ? 'animate-pulse bg-amber' : 'bg-subtle'}`} />
                    {sent ? '202 accepted' : isLoading ? 'enviando' : 'pronto'}
                </span>
            </div>

            {sent ? (
                <div className="p-6 sm:p-8" role="status" aria-live="polite">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-ink">
                        <LuCheck className="size-6" aria-hidden />
                    </div>
                    <h3 className="mt-5 text-2xl font-semibold tracking-[-0.025em] text-fg">Mensagem recebida!</h3>
                    <p className="mt-2 leading-relaxed text-muted">
                        A API aceitou sua mensagem e a colocou na fila. A partir daqui um worker cuida da entrega e eu sou avisado na hora.
                        Logo entrarei em contato.
                    </p>

                    <ol className="mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-[11px]">
                        {pipeline.map((step, index) => (
                            <li
                                key={step}
                                className="flex animate-[pop-in_0.45s_ease-out_both] items-center gap-1.5"
                                style={{ animationDelay: `${index * 260 + 200}ms` }}
                            >
                                {index > 0 && <LuChevronRight className="size-3.5 text-subtle" aria-hidden />}
                                <span
                                    className={`rounded-md border px-2 py-1.5 ${
                                        index === 0 ? 'border-accent-text/40 bg-accent-text/10 text-accent-text' : 'border-line text-muted'
                                    }`}
                                >
                                    {step}
                                </span>
                            </li>
                        ))}
                    </ol>

                    <button type="button" onClick={() => setSent(false)} className="btn btn-secondary mt-8">
                        Enviar outra mensagem
                    </button>
                </div>
            ) : (
                <div className="p-6 sm:p-8">
                    <h3 className="text-2xl font-semibold tracking-[-0.025em] text-fg">Vamos conversar?</h3>
                    <p className="mt-2 text-muted">Tem um projeto em mente ou quer apenas trocar uma ideia? Me mande uma mensagem!</p>

                    <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="contact-name" className={labelClass}>
                                    Seu nome
                                </label>
                                <input
                                    {...register('name')}
                                    id="contact-name"
                                    type="text"
                                    autoComplete="name"
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                                    className={`h-12 ${fieldClass(Boolean(errors.name))}`}
                                />
                                {errors.name && (
                                    <p id="contact-name-error" className="mt-1.5 text-xs text-rose">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="contact-email" className={labelClass}>
                                    Seu e-mail
                                </label>
                                <input
                                    {...register('email')}
                                    id="contact-email"
                                    type="email"
                                    autoComplete="email"
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                                    className={`h-12 ${fieldClass(Boolean(errors.email))}`}
                                />
                                {errors.email && (
                                    <p id="contact-email-error" className="mt-1.5 text-xs text-rose">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="contact-message" className={labelClass}>
                                <span>Mensagem</span>
                                <span className={`tracking-normal normal-case ${messageLength > MESSAGE_MAX ? 'text-rose' : ''}`}>
                                    {messageLength}/{MESSAGE_MAX}
                                </span>
                            </label>
                            <textarea
                                {...register('message')}
                                id="contact-message"
                                rows={5}
                                aria-invalid={Boolean(errors.message)}
                                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                                className={`resize-none py-3 leading-relaxed ${fieldClass(Boolean(errors.message))}`}
                                placeholder="Gostaria de falar sobre..."
                            />
                            {errors.message && (
                                <p id="contact-message-error" className="mt-1.5 text-xs text-rose">
                                    {errors.message.message}
                                </p>
                            )}
                        </div>

                        {submitError && (
                            <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose/30 bg-rose/10 px-4 py-3 text-sm text-rose">
                                <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                                {submitError}
                            </p>
                        )}

                        <button type="submit" disabled={isLoading} className="btn btn-primary h-12 w-full text-[15px]">
                            {isLoading ? (
                                <>
                                    <LuLoaderCircle className="size-4 animate-spin" aria-hidden /> Enviando...
                                </>
                            ) : (
                                <>
                                    <LuSend className="size-4" aria-hidden /> Enviar mensagem
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
