/**
 * Phosphor-backed icons — every icon exported by @truchot/design-system/icons.
 *
 * Names below resolve to @phosphor-icons/react but keep their stable
 * (lucide-compatible) identifiers, so removing lucide-react required no
 * consumer change. To change an icon's drawing, swap the Phosphor component
 * on its line — never touch consumers.
 *
 * We import from the `/ssr` entry: it renders identical SVG for our
 * className/size usage but does NOT call `createContext` at module load, so
 * these icons are safe to pull into React Server Components and API routes
 * (the default entry breaks page-data collection under the react-server
 * condition). The app uses no IconContext.Provider, so nothing is lost.
 */
export { Archive } from '@phosphor-icons/react/ssr';
export { ArrowClockwise as Redo } from '@phosphor-icons/react/ssr';
export { ArrowCounterClockwise as RotateCcw, ArrowCounterClockwise as Undo } from '@phosphor-icons/react/ssr';
export { ArrowLeft } from '@phosphor-icons/react/ssr';
export { ArrowRight } from '@phosphor-icons/react/ssr';
export { ArrowSquareOut as ExternalLink } from '@phosphor-icons/react/ssr';
export { ArrowUp } from '@phosphor-icons/react/ssr';
export { ArrowsClockwise as RefreshCw } from '@phosphor-icons/react/ssr';
export { ArrowsOut as Maximize2 } from '@phosphor-icons/react/ssr';
export { Atom } from '@phosphor-icons/react/ssr';
export { Bell } from '@phosphor-icons/react/ssr';
export { BellSlash as BellOff } from '@phosphor-icons/react/ssr';
export { BookOpen } from '@phosphor-icons/react/ssr';
export { BracketsCurly as Variable } from '@phosphor-icons/react/ssr';
export { Briefcase } from '@phosphor-icons/react/ssr';
export { BuildingOffice as Building, BuildingOffice as Building2 } from '@phosphor-icons/react/ssr';
export { Calculator } from '@phosphor-icons/react/ssr';
export { CalendarBlank as Calendar } from '@phosphor-icons/react/ssr';
export { CalendarDot as CalendarClock } from '@phosphor-icons/react/ssr';
export { CalendarDots as CalendarDays } from '@phosphor-icons/react/ssr';
export { CalendarX as CalendarX2 } from '@phosphor-icons/react/ssr';
export { Car } from '@phosphor-icons/react/ssr';
export { CaretDoubleLeft as ChevronsLeft } from '@phosphor-icons/react/ssr';
export { CaretDoubleRight as ChevronsRight } from '@phosphor-icons/react/ssr';
export { CaretDown as ChevronDown, CaretDown as ChevronDownIcon } from '@phosphor-icons/react/ssr';
export { CaretLeft as ChevronLeft } from '@phosphor-icons/react/ssr';
export { CaretRight as ChevronRight, CaretRight as ChevronRightIcon } from '@phosphor-icons/react/ssr';
export { CaretUp as ChevronUp, CaretUp as ChevronUpIcon } from '@phosphor-icons/react/ssr';
export { CaretUpDown as ChevronsUpDown } from '@phosphor-icons/react/ssr';
export { ChalkboardTeacher } from '@phosphor-icons/react/ssr';
export { ChartBar as BarChart3 } from '@phosphor-icons/react/ssr';
export { ChartPie as PieChart } from '@phosphor-icons/react/ssr';
export { Chat as MessageSquare } from '@phosphor-icons/react/ssr';
export { Check, Check as CheckIcon } from '@phosphor-icons/react/ssr';
export { CheckCircle, CheckCircle as CheckCircle2 } from '@phosphor-icons/react/ssr';
// Variante PLEINE du cercle coché : même composant que CheckCircle, dont le
// dessin par défaut est un contour. Ce nom signale que l'appel doit passer
// weight="fill" — ce prop reste donc visible côté consommateur, faute de quoi
// l'icône retomberait sur son contour sans que rien ne le signale.
export { CheckCircle as CheckCircleFilled } from '@phosphor-icons/react/ssr';
export { CheckSquare } from '@phosphor-icons/react/ssr';
export { Circle, Circle as CircleIcon } from '@phosphor-icons/react/ssr';
export { CircleNotch as Loader2, CircleNotch as Loader2Icon, CircleNotch as LoaderCircle } from '@phosphor-icons/react/ssr';
export { ClipboardText as ClipboardCheck, ClipboardText as ClipboardList } from '@phosphor-icons/react/ssr';
export { Clock } from '@phosphor-icons/react/ssr';
export { ClockCounterClockwise as History } from '@phosphor-icons/react/ssr';
export { ClosedCaptioning as Captions } from '@phosphor-icons/react/ssr';
export { Copy } from '@phosphor-icons/react/ssr';
export { CreditCard } from '@phosphor-icons/react/ssr';
export { CurrencyDollar as DollarSign } from '@phosphor-icons/react/ssr';
export { CurrencyEur as Euro } from '@phosphor-icons/react/ssr';
export { CursorClick as MousePointerClick } from '@phosphor-icons/react/ssr';
export { DeviceMobile as Smartphone } from '@phosphor-icons/react/ssr';
export { DeviceTablet as Tablet } from '@phosphor-icons/react/ssr';
export { DotsSix as GripHorizontal } from '@phosphor-icons/react/ssr';
export { DotsSixVertical as GripVertical } from '@phosphor-icons/react/ssr';
export { DotsThree as MoreHorizontal } from '@phosphor-icons/react/ssr';
export { DotsThreeVertical as MoreVertical } from '@phosphor-icons/react/ssr';
export { DownloadSimple as Download } from '@phosphor-icons/react/ssr';
export { Envelope as Mail, Envelope as MailPlus } from '@phosphor-icons/react/ssr';
export { Eye } from '@phosphor-icons/react/ssr';
export { EyeSlash as EyeOff } from '@phosphor-icons/react/ssr';
export { FileDoc as FileCheck } from '@phosphor-icons/react/ssr';
export { FilePlus } from '@phosphor-icons/react/ssr';
export { FileText } from '@phosphor-icons/react/ssr';
export { FloppyDisk as Save } from '@phosphor-icons/react/ssr';
export { FolderOpen } from '@phosphor-icons/react/ssr';
export { Funnel as Filter } from '@phosphor-icons/react/ssr';
export { FunnelX as FilterX } from '@phosphor-icons/react/ssr';
export { Gear as Settings } from '@phosphor-icons/react/ssr';
export { GitBranch } from '@phosphor-icons/react/ssr';
export { Globe } from '@phosphor-icons/react/ssr';
export { GoogleLogo } from '@phosphor-icons/react/ssr';
export { GraduationCap } from '@phosphor-icons/react/ssr';
export { GridNine as Grid3X3 } from '@phosphor-icons/react/ssr';
export { Handshake } from '@phosphor-icons/react/ssr';
export { HandHeart as HeartHandshake } from '@phosphor-icons/react/ssr';
export { Hash } from '@phosphor-icons/react/ssr';
export { Heart } from '@phosphor-icons/react/ssr';
export { House as Home } from '@phosphor-icons/react/ssr';
export { Image } from '@phosphor-icons/react/ssr';
export { Info } from '@phosphor-icons/react/ssr';
export { Intersect as Blend } from '@phosphor-icons/react/ssr';
export { Key as KeyRound } from '@phosphor-icons/react/ssr';
export { Lightbulb } from '@phosphor-icons/react/ssr';
export { Lightning as Zap } from '@phosphor-icons/react/ssr';
export { Link } from '@phosphor-icons/react/ssr';
export { LinkBreak as Unlink } from '@phosphor-icons/react/ssr';
export { ListBullets as List } from '@phosphor-icons/react/ssr';
export { ListNumbers as ListOrdered } from '@phosphor-icons/react/ssr';
export { Lock } from '@phosphor-icons/react/ssr';
export { Mailbox } from '@phosphor-icons/react/ssr';
export { MagnifyingGlass as Search, MagnifyingGlass as SearchIcon } from '@phosphor-icons/react/ssr';
export { MapPin } from '@phosphor-icons/react/ssr';
export { Medal as Award } from '@phosphor-icons/react/ssr';
export { Megaphone } from '@phosphor-icons/react/ssr';
export { Minus, Minus as MinusIcon } from '@phosphor-icons/react/ssr';
export { Monitor } from '@phosphor-icons/react/ssr';
export { MusicNotes as Music } from '@phosphor-icons/react/ssr';
export { Newspaper } from '@phosphor-icons/react/ssr';
export { NotePencil as Edit, NotePencil as FilePen } from '@phosphor-icons/react/ssr';
export { Package } from '@phosphor-icons/react/ssr';
export { PaperPlaneTilt as Send } from '@phosphor-icons/react/ssr';
export { Paperclip } from '@phosphor-icons/react/ssr';
export { Paragraph as Pilcrow } from '@phosphor-icons/react/ssr';
export { Pause } from '@phosphor-icons/react/ssr';
export { PenNib as PenTool } from '@phosphor-icons/react/ssr';
export { PencilSimple as Pencil, PencilSimple as PencilIcon } from '@phosphor-icons/react/ssr';
export { Phone } from '@phosphor-icons/react/ssr';
export { Play } from '@phosphor-icons/react/ssr';
export { PlayCircle } from '@phosphor-icons/react/ssr';
export { Plus, Plus as PlusIcon } from '@phosphor-icons/react/ssr';
export { PlusCircle } from '@phosphor-icons/react/ssr';
export { Printer } from '@phosphor-icons/react/ssr';
export { Prohibit as Ban } from '@phosphor-icons/react/ssr';
export { Pulse as Activity } from '@phosphor-icons/react/ssr';
export { PuzzlePiece as Blocks } from '@phosphor-icons/react/ssr';
export { Question as HelpCircle } from '@phosphor-icons/react/ssr';
export { RadioButton as CircleDot } from '@phosphor-icons/react/ssr';
export { Receipt } from '@phosphor-icons/react/ssr';
export { Rectangle as RectangleHorizontal } from '@phosphor-icons/react/ssr';
export { Scroll as ScrollText } from '@phosphor-icons/react/ssr';
export { ShareNetwork as Share2 } from '@phosphor-icons/react/ssr';
export { Shield } from '@phosphor-icons/react/ssr';
export { ShieldCheck } from '@phosphor-icons/react/ssr';
export { Sidebar as PanelLeftIcon } from '@phosphor-icons/react/ssr';
export { SignIn as LogIn } from '@phosphor-icons/react/ssr';
export { SignOut as LogOut } from '@phosphor-icons/react/ssr';
export { Signature, Signature as FileSignature } from '@phosphor-icons/react/ssr';
export { SlidersHorizontal } from '@phosphor-icons/react/ssr';
export { Smiley as Smile } from '@phosphor-icons/react/ssr';
export { Square } from '@phosphor-icons/react/ssr';
export { SquaresFour as LayoutGrid } from '@phosphor-icons/react/ssr';
export { Stamp } from '@phosphor-icons/react/ssr';
export { Star } from '@phosphor-icons/react/ssr';
export { Table, Table as FileSpreadsheet } from '@phosphor-icons/react/ssr';
export { Tag } from '@phosphor-icons/react/ssr';
export { Target } from '@phosphor-icons/react/ssr';
export { TextAlignCenter as AlignCenter } from '@phosphor-icons/react/ssr';
export { TextAlignLeft as AlignLeft } from '@phosphor-icons/react/ssr';
export { TextAlignRight as AlignRight } from '@phosphor-icons/react/ssr';
export { TextB as Bold } from '@phosphor-icons/react/ssr';
export { TextH as HeadingIcon } from '@phosphor-icons/react/ssr';
export { TextHFive as Heading5 } from '@phosphor-icons/react/ssr';
export { TextHFour as Heading4 } from '@phosphor-icons/react/ssr';
export { TextHOne as Heading1 } from '@phosphor-icons/react/ssr';
export { TextHSix as Heading6 } from '@phosphor-icons/react/ssr';
export { TextHThree as Heading3 } from '@phosphor-icons/react/ssr';
export { TextHTwo as Heading2 } from '@phosphor-icons/react/ssr';
export { TextItalic as Italic } from '@phosphor-icons/react/ssr';
export { TextStrikethrough as Strikethrough } from '@phosphor-icons/react/ssr';
export { TextT as Type } from '@phosphor-icons/react/ssr';
export { TextUnderline as Underline } from '@phosphor-icons/react/ssr';
export { ToggleLeft } from '@phosphor-icons/react/ssr';
export { Trash, Trash as Trash2 } from '@phosphor-icons/react/ssr';
export { Tray as Inbox } from '@phosphor-icons/react/ssr';
export { TrendDown as TrendingDown } from '@phosphor-icons/react/ssr';
export { TrendUp as TrendingUp } from '@phosphor-icons/react/ssr';
export { UploadSimple as Upload } from '@phosphor-icons/react/ssr';
export { User } from '@phosphor-icons/react/ssr';
export { UserFocus as UserSearch } from '@phosphor-icons/react/ssr';
export { UserPlus } from '@phosphor-icons/react/ssr';
export { Users } from '@phosphor-icons/react/ssr';
export { VideoCamera as Video } from '@phosphor-icons/react/ssr';
export { Warning as AlertTriangle } from '@phosphor-icons/react/ssr';
export { WarningCircle as AlertCircle } from '@phosphor-icons/react/ssr';
export { WebhooksLogo as Webhook } from '@phosphor-icons/react/ssr';
export { X, X as XIcon } from '@phosphor-icons/react/ssr';
export { XCircle } from '@phosphor-icons/react/ssr';
