import * as React from "react"
import { cn } from "../utils"
import { inputClassName } from "./input"

/**
 * UncontrolledInput - A strictly uncontrolled input component
 *
 * This component uses:
 * - A `defaultValue` prop for initial value
 * - Optional `onChange` for notifications (but doesn't control the value)
 * - Refs to access the current value when needed
 *
 * Use this when:
 * - You don't need to control the input value in React state
 * - Building simple forms that submit on button click
 * - Performance is critical (fewer re-renders)
 *
 * Example:
 * ```tsx
 * const inputRef = useRef<HTMLInputElement>(null)
 * <UncontrolledInput
 *   ref={inputRef}
 *   defaultValue="initial"
 *   onChange={(e) => console.log('changed:', e.target.value)}
 * />
 * // Access value: inputRef.current?.value
 * ```
 */

interface UncontrolledInputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "value"> {
  defaultValue?: string | number | readonly string[]
  onChange?: React.ChangeEventHandler<HTMLInputElement>
  className?: string
  type?: React.HTMLInputTypeAttribute
}

const UncontrolledInput = React.forwardRef<HTMLInputElement, UncontrolledInputProps>(
  ({ className, type = "text", defaultValue = '', onChange, ...props }, ref) => {
    // Development warning for controlled props
    if (process.env.NODE_ENV === 'development' && 'value' in props) {
      console.warn(
        'UncontrolledInput received a `value` prop. ' +
        'This will be ignored to maintain uncontrolled behavior. ' +
        'Use ControlledInput if you want controlled behavior.'
      )
    }

    return (
      <input
        ref={ref}
        type={type}
        data-slot="uncontrolled-input"
        className={cn(inputClassName, className)}
        defaultValue={defaultValue}
        onChange={onChange}
        {...props}
      />
    )
  }
)

UncontrolledInput.displayName = "UncontrolledInput"

export { UncontrolledInput }
export type { UncontrolledInputProps }
