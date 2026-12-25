'use client';

import { useState, useRef, useEffect } from 'react';
import { ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { ROLE_OPTIONS, INQUIRY_TYPE_OPTIONS, BETA_ACCESS_REQUEST } from '@/lib/constants';
import { submitContactMessage, type ApiError } from '@/lib/api';
import { validateContactForm, hasErrors } from '@/lib/validation';
import {
    TurnstileWidget,
    isTurnstileEnabled,
    type TurnstileHandle,
} from '@/components/ui/TurnstileWidget';

interface FormData {
    name: string;
    email: string;
    company: string;
    role: string;
    inquiryType: string;
    message: string;
}

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const INITIAL_FORM: FormData = {
    name: '',
    email: '',
    company: '',
    role: '',
    inquiryType: '',
    message: '',
};

/* What a beta access request starts with. The inquiry type must be one of
   the INQUIRY_TYPE_OPTIONS values, which mirror the backend enum. */
const BETA_REQUEST_PREFILL = {
    inquiryType: 'General Inquiry',
    message: 'I would like to request beta access to the Starter plan.',
} as const;

export function ContactForm() {
    const [form, setForm] = useState<FormData>(INITIAL_FORM);
    const [isBetaRequest, setIsBetaRequest] = useState(false);
    const hpRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<FormStatus>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const turnstileRef = useRef<TurnstileHandle>(null);

    /* A visitor who arrives from the Starter plan's "Request Beta Access"
       button (/?request=beta-access#contact) gets the inquiry type and the
       message filled in, and can still edit both. It is read after mount:
       the exported HTML is built without a query, so the first render has
       to stay empty to match it. Fields the visitor already typed in are
       left alone. */
    useEffect(() => {
        const request = new URLSearchParams(window.location.search).get('request');
        if (request !== BETA_ACCESS_REQUEST) return;
        setIsBetaRequest(true);
        setForm((prev) => ({
            ...prev,
            inquiryType: prev.inquiryType || BETA_REQUEST_PREFILL.inquiryType,
            message: prev.message || BETA_REQUEST_PREFILL.message,
        }));
    }, []);

    // Frontend field name to backend field name
    const fieldMap: Record<string, string> = {
        name: 'full_name',
        email: 'work_email',
        company: 'company',
        role: 'role',
        inquiryType: 'inquiry_type',
        message: 'message',
    };

    /* Re-checks one field against the same rules submit uses, then shows or
       clears its inline error. */
    function revalidate(name: string, values: FormData) {
        const backendName = fieldMap[name] ?? name;
        const error = validateContactForm(values)[backendName];
        setFieldErrors((prev) => {
            if (error) return { ...prev, [backendName]: error };
            if (!prev[backendName]) return prev;
            const next = { ...prev };
            delete next[backendName];
            return next;
        });
    }

    /* Shared by the native inputs and the custom SelectField, which reports
       a plain value rather than a change event. While a field shows an
       error it is re-checked on every change, so the message clears as soon
       as the input is valid. */
    function setField(name: string, value: string) {
        const next = { ...form, [name]: value };
        setForm(next);
        if (fieldErrors[fieldMap[name] ?? name]) revalidate(name, next);
    }

    /* Leaving a field checks it, so a mistake shows before submit. Fields
       the visitor never focused stay quiet until submit. */
    function handleBlur(name: string) {
        revalidate(name, form);
    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) {
        setField(e.target.name, e.target.value);
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const clientErrors = validateContactForm(form);
        if (hasErrors(clientErrors)) {
            setFieldErrors(clientErrors);
            setStatus('error');
            setErrorMessage('Please fix the errors above.');
            return;
        }

        if (isTurnstileEnabled && !turnstileToken) {
            setStatus('error');
            setErrorMessage('Please complete the verification challenge below.');
            return;
        }

        setStatus('submitting');
        setErrorMessage('');
        setFieldErrors({});

        try {
            await submitContactMessage(
                {
                    full_name: form.name,
                    work_email: form.email,
                    company: form.company,
                    role: form.role,
                    inquiry_type: form.inquiryType,
                    message: form.message,
                    turnstileToken: turnstileToken ?? undefined,
                    _hp_field: hpRef.current?.value || undefined,
                },
                idempotencyKey,
            );
            setStatus('success');
            setForm(INITIAL_FORM);
        } catch (err: unknown) {
            setStatus('error');
            // Turnstile tokens are single-use; reset for a fresh one on retry.
            turnstileRef.current?.reset();
            setTurnstileToken(null);
            const apiErr = err as ApiError & { status?: number };

            if (apiErr.code === 'validation_error' && 'details' in apiErr) {
                setFieldErrors(apiErr.details.fieldErrors);
                setErrorMessage('Please fix the errors above.');
            } else if (apiErr.code === 'rate_limit_exceeded') {
                setErrorMessage('Too many attempts. Please try again in a minute.');
            } else {
                setErrorMessage(
                    apiErr.message || 'Something went wrong. Please try again.',
                );
            }
        }
    }

    function getFieldError(backendField: string): string | undefined {
        const errors = fieldErrors[backendField];
        return errors?.[0];
    }

    if (status === 'success') {
        return (
            <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
                <h3
                    className="text-xl font-bold text-text-primary mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                >
                    Message Sent
                </h3>
                <p
                    className="text-sm text-text-secondary max-w-sm mx-auto"
                    style={{ fontFamily: 'var(--font-body)' }}
                >
                    Thanks for reaching out. We&apos;ll get back to you within
                    1 business day.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setStatus('idle');
                        setIdempotencyKey(crypto.randomUUID());
                    }}
                    className="mt-6 text-sm font-semibold text-primary hover:text-primary-dark transition-colors cursor-pointer"
                    style={{ fontFamily: 'var(--font-body)' }}
                >
                    Send another message
                </button>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 lg:flex lg:h-full lg:flex-col"
            noValidate
        >
            {/* Honeypot - hidden from real users, uncontrolled to avoid autofill issues */}
            <input
                ref={hpRef}
                type="text"
                name="website_url"
                defaultValue=""
                style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
                tabIndex={-1}
                autoComplete="new-password"
                aria-hidden="true"
            />

            {/* Name + Email row */}
            <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                    label="Full Name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={() => handleBlur('name')}
                    required
                    placeholder="Jane Smith"
                    error={getFieldError('full_name')}
                />
                <FormField
                    label="Work Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur('email')}
                    required
                    placeholder="jane@acmelaw.com"
                    error={getFieldError('work_email')}
                />
            </div>

            {/* Company + Role row */}
            <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                    label="Company"
                    name="company"
                    type="text"
                    value={form.company}
                    onChange={handleChange}
                    onBlur={() => handleBlur('company')}
                    required
                    placeholder="Acme Law LLP"
                    error={getFieldError('company')}
                />
                <SelectField
                    label="Role"
                    name="role"
                    value={form.role}
                    onChange={(v) => setField('role', v)}
                    onBlur={() => handleBlur('role')}
                    required
                    options={ROLE_OPTIONS}
                    error={getFieldError('role')}
                />
            </div>

            {/* Inquiry Type */}
            <div>
                <SelectField
                    label="Inquiry Type"
                    name="inquiryType"
                    value={form.inquiryType}
                    onChange={(v) => setField('inquiryType', v)}
                    onBlur={() => handleBlur('inquiryType')}
                    required
                    options={INQUIRY_TYPE_OPTIONS}
                    error={getFieldError('inquiry_type')}
                />
            </div>

            {/* Message: grows to fill the card so there is no empty space
                below the submit button on lg (the card is stretched to the
                taller left column). */}
            <div className="lg:flex lg:flex-1 lg:flex-col lg:min-h-0">
                <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-text-primary mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                >
                    Message
                </label>
                <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    onBlur={() => handleBlur('message')}
                    aria-required="true"
                    aria-invalid={!!getFieldError('message')}
                    aria-describedby={getFieldError('message') ? 'message-error' : undefined}
                    rows={4}
                    placeholder="Tell us about your patent workflow, portfolio size, or compliance needs..."
                    className={`w-full rounded-lg border bg-white/70 backdrop-blur-md px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none transition-[color,background-color,border-color,box-shadow] duration-200 resize-y lg:flex-1 lg:min-h-40 ${
                        getFieldError('message')
                            ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                            : 'border-card-border hover:border-primary/35 hover:bg-white/90 hover:shadow-md hover:shadow-primary/[0.06] focus:border-primary focus:bg-white/90 focus:ring-2 focus:ring-primary/20'
                    }`}
                    style={{ fontFamily: 'var(--font-body)' }}
                />
                {getFieldError('message') && (
                    <p
                        id="message-error"
                        role="alert"
                        className="mt-1.5 text-xs text-danger"
                        style={{ fontFamily: 'var(--font-body)' }}
                    >
                        {getFieldError('message')}
                    </p>
                )}
            </div>

            {/* Error Message */}
            {status === 'error' && (
                <div className="flex items-center gap-2 text-danger text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span style={{ fontFamily: 'var(--font-body)' }}>
                        {errorMessage}
                    </span>
                </div>
            )}

            {/* Bot verification (Cloudflare Turnstile) */}
            <TurnstileWidget
                ref={turnstileRef}
                onVerify={setTurnstileToken}
                onExpire={() => setTurnstileToken(null)}
                onError={() => setTurnstileToken(null)}
                className="w-full"
            />

            {/* Submit */}
            <Button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full justify-center"
                size="lg"
            >
                {status === 'submitting' ? (
                    'Sending...'
                ) : (
                    <>
                        {isBetaRequest ? 'Request Beta Access' : 'Request a Demo'}
                        <ArrowRight className="w-4 h-4" />
                    </>
                )}
            </Button>
        </form>
    );
}

/* ── Reusable form primitives ── */

function FormField({
    label,
    name,
    type,
    value,
    onChange,
    onBlur,
    required,
    placeholder,
    error,
}: {
    label: string;
    name: string;
    type: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur?: () => void;
    required?: boolean;
    placeholder?: string;
    error?: string;
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="block text-sm font-semibold text-text-primary mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
            >
                {label}
            </label>
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                aria-required={required}
                aria-invalid={!!error}
                aria-describedby={error ? `${name}-error` : undefined}
                placeholder={placeholder}
                className={`w-full rounded-lg border bg-white/70 backdrop-blur-md px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none transition-[color,background-color,border-color,box-shadow] duration-200 ${
                    error
                        ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                        : 'border-card-border hover:border-primary/35 hover:bg-white/90 hover:shadow-md hover:shadow-primary/[0.06] focus:border-primary focus:bg-white/90 focus:ring-2 focus:ring-primary/20'
                }`}
                style={{ fontFamily: 'var(--font-body)' }}
            />
            {error && (
                <p
                    id={`${name}-error`}
                    role="alert"
                    className="mt-1.5 text-xs text-danger"
                    style={{ fontFamily: 'var(--font-body)' }}
                >
                    {error}
                </p>
            )}
        </div>
    );
}

