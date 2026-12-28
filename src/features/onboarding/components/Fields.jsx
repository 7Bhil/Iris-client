import { messages } from '../messages'

const base =
  'h-11 w-full rounded-[0.65rem] border bg-background px-3 text-base text-foreground sm:text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2'
const normal = 'border-input focus-visible:border-primary focus-visible:ring-primary/30'
const invalide = 'border-destructive focus-visible:ring-destructive/30'

function IconeErreur() {
  return (
    <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
      <path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 5a.75.75 0 011.5 0v3.5a.75.75 0 01-1.5 0V5zM8 10.25a.9.9 0 110 1.8.9.9 0 010-1.8z" />
    </svg>
  )
}

function Coque({ id, label, required, hint, error, className = '', children }) {
  const describedBy =
    [hint && `${id}-aide`, error && `${id}-erreur`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            {' '}*
          </span>
        ) : (
          <span className="font-normal text-muted-foreground"> {messages.champFacultatif}</span>
        )}
      </label>
      {children({
        'aria-required': required || undefined,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {hint && (
        <p id={`${id}-aide`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-erreur`} className="mt-1.5 flex gap-1.5 text-sm font-medium text-destructive">
          <IconeErreur />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export function TextField({ id, label, required, hint, error, className, ...props }) {
  return (
    <Coque {...{ id, label, required, hint, error, className }}>
      {(aria) => (
        <input id={id} className={`${base} ${error ? invalide : normal}`} {...aria} {...props} />
      )}
    </Coque>
  )
}

export function SelectField({ id, label, required, hint, error, className, placeholder, options, ...props }) {
  return (
    <Coque {...{ id, label, required, hint, error, className }}>
      {(aria) => (
        <div className="relative">
          <select
            id={id}
            className={`${base} appearance-none pr-10 ${error ? invalide : normal} ${
              props.value ? '' : 'text-muted-foreground'
            }`}
            {...aria}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value} className="text-foreground">
                {option.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </div>
      )}
    </Coque>
  )
}

export function TextAreaField({ id, label, required, hint, error, className, ...props }) {
  return (
    <Coque {...{ id, label, required, hint, error, className }}>
      {(aria) => (
        <textarea
          id={id}
          rows={4}
          className={`${base} h-auto min-h-28 py-2.5 leading-relaxed ${error ? invalide : normal}`}
          {...aria}
          {...props}
        />
      )}
    </Coque>
  )
}
