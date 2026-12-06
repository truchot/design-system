import * as React from "react"
import { cn } from "../utils"
import { inputClassName } from "./input"

/**
 * ControlledInput - A strictly controlled input component
 *
 * This component MUST be used with:
 * - A `value` prop (never undefined)
 * - An `onChange` handler
 *
 * Use this when:
 * - Managing form state with React Hook Form, Formik, or custom state
 * - You need full control over the input value
 * - Implementing validation, formatting, or masking
 *
 * Example:
 * ```tsx
 * const [value, setValue] = useState('')
 * <ControlledInput
 *   value={value}
 *   onChange={(e) => setValue(e.target.value)}
 * />
 * ```
 */

interface ControlledInputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "value" | "defaultValue"> {
  value: string | number | readonly string[]
  onChange: React.ChangeEventHandler<HTMLInputElement>
  className?: string
  type?: React.HTMLInputTypeAttribute
}

const ControlledInput = React.forwardRef<HTMLInputElement, ControlledInputProps>(
  ({ className, type = "text", value, onChange, ...props }, ref) => {
    // Ensure value is never undefined
    const safeValue = value ?? ''

    // Development warning for undefined values
    if (process.env.NODE_ENV === 'development' && value === undefined) {
      console.warn(
        'ControlledInput received undefined value. ' +
        'This will be converted to empty string to maintain controlled behavior. ' +
        'Consider using UncontrolledInput if you want uncontrolled behavior.'
      )
    }

    return (
      <input
        ref={ref}
        type={type}
        data-slot="controlled-input"
        className={cn(inputClassName, className)}
        value={safeValue}
        onChange={onChange}
        {...props}
      />
    )
  }
)

ControlledInput.displayName = "ControlledInput"

export { ControlledInput }
export type { ControlledInputProps }
