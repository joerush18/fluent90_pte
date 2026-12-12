import { createContext, forwardRef, useContext, type ButtonHTMLAttributes, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'sm' | 'md'

/** Inside the mock exam frame buttons stay flat and plain, like the real test. */
const FlatContext = createContext(false)
export function FlatButtons({ children }: { children: ReactNode }) {
  return <FlatContext.Provider value>{children}</FlatContext.Provider>
}

const disabled = 'disabled:cursor-not-allowed disabled:opacity-50'

// Outlined clay buttons for the app (see .clay-btn in styles/index.css).
const clay: Record<Variant, string> = {
  primary: 'clay-btn clay-btn-primary',
  secondary: 'clay-btn clay-btn-ghost',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-transparent font-bold text-slate-700 hover:border-ink hover:bg-band ' +
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink focus-visible:ring-offset-2 dark:text-slate-200 dark:hover:border-slate-400 dark:hover:bg-slate-800 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-950',
}
const claySizes: Record<Size, string> = {
  sm: '!min-h-[44px] !rounded-xl !px-3.5 text-sm',
  md: 'min-h-[48px] px-5 text-sm',
}
const clayDisabled = `${disabled} disabled:!transform-none disabled:hover:!shadow-[4px_4px_0_#2D3748] dark:disabled:hover:!shadow-[4px_4px_0_#0B0F19]`

// Flat exam styles.
const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ' +
  disabled

const flat: Record<Variant, string> = {
  primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 disabled:hover:bg-indigo-600',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 ' +
    'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
  ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
}

const flatSizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  const isFlat = useContext(FlatContext)
  const cls = isFlat
    ? `${base} ${flat[variant]} ${flatSizes[size]}`
    : `${clay[variant]} ${claySizes[size]} ${clayDisabled}`
  return <button ref={ref} type={type} className={`${cls} ${className}`} {...rest} />
})

export default Button
