/**
 * @truchot/design-system - Primitives
 *
 * All primitive UI components re-exported from a single entry point.
 */

// ─── Button ───
export { Button, ButtonCircleIcon, buttonVariants } from './button';

// ─── Badge ───
export { Badge, badgeVariants } from './badge';

// ─── Source Link ───
export { SourceLink, SourceLinks } from './source-link';
export type { SourceLinkItem } from './source-link';

// ─── Input ───
export { Input, inputClassName } from './input';
export { ControlledInput, type ControlledInputProps } from './controlled-input';
export { UncontrolledInput, type UncontrolledInputProps } from './uncontrolled-input';

// ─── Label ───
export { Label } from './label';

// ─── Checkbox ───
export { Checkbox } from './checkbox';

// ─── Radio Group ───
export { RadioGroup, RadioGroupItem } from './radio-group';

// ─── Select ───
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select';

// ─── Switch ───
export { Switch } from './switch';

// ─── Textarea ───
export { Textarea, textareaClassNames, type TextareaProps } from './textarea';
export { RichTextarea, type RichTextareaProps } from './rich-textarea';

// ─── Toggle ───
export { Toggle, toggleVariants } from './toggle';

// ─── Toggle Group ───
export { ToggleGroup, ToggleGroupItem } from './toggle-group';

// ─── Separator ───
export { Separator } from './separator';

// ─── Skeleton ───
export {
  Skeleton,
  CardSkeleton,
  TableRowSkeleton,
  ListItemSkeleton,
  FormSkeleton,
  TextSkeleton,
} from './skeleton';

// ─── Avatar ───
export { Avatar, AvatarImage, AvatarFallback } from './avatar';
export { InitialsAvatar, AvatarGroup, getInitials } from './initials-avatar';
export type { InitialsAvatarProps, AvatarGroupProps } from './initials-avatar';

export { PasswordInput } from './password-input';
export type { PasswordInputProps } from './password-input';

export { StarRating } from './star-rating';
export type { StarRatingProps } from './star-rating';

export { DragHandle } from './drag-handle';
export type { DragHandleProps } from './drag-handle';

export { FileDropzone } from './file-dropzone';
export type { FileDropzoneHandle, FileDropzoneProps } from './file-dropzone';

// ─── Scroll Area ───
export { ScrollArea, ScrollBar } from './scroll-area';

// ─── Progress ───
export { Progress } from './progress';

// ─── Tooltip ───
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './tooltip';

// ─── Input OTP ───
export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from './input-otp';

// ─── Loading Spinner ───
export { LoadingSpinner } from './loading-spinner';

// ─── Trash Button ───
export { TrashButton } from './trash-button';

// ─── Prefixed Input ───
export { PrefixedInput } from './prefixed-input';
export type { PrefixedInputProps } from './prefixed-input';

// ─── Search Input ───
export { SearchInput } from './search-input';
export type { SearchInputProps } from './search-input';

// ─── Formatted Input ───
export { FormattedInput, digitsOnly } from './formatted-input';
export type { FormattedInputProps } from './formatted-input';

