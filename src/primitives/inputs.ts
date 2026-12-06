/**
 * Input Components Export
 *
 * Provides controlled and uncontrolled input components to prevent
 * React warnings about switching between controlled/uncontrolled states.
 */

export { Input, inputClassName } from './input'
export { ControlledInput, type ControlledInputProps } from './controlled-input'
export { UncontrolledInput, type UncontrolledInputProps } from './uncontrolled-input'

/**
 * Quick Reference:
 *
 * ControlledInput:
 * - MUST have a `value` prop (never undefined)
 * - MUST have an `onChange` handler
 * - Use when managing state with React
 *
 * UncontrolledInput:
 * - Uses `defaultValue` for initial value
 * - Access value via refs
 * - Use for simple forms or better performance
 *
 * Input (deprecated):
 * - Generic input, can cause warnings
 * - Keep for backward compatibility only
 */
