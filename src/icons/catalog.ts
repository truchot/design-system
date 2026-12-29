/**
 * Iconography catalog.
 *
 * Library: Phosphor Icons (@phosphor-icons/react) — lucide-react has been removed.
 *
 * Documents, by functional category, which Phosphor component each stable
 * (lucide-compatible) name resolves to. The source of truth is `./phosphor.ts`:
 * keep this map in sync when an icon's drawing changes there.
 * Import it from `@truchot/design-system/icons/catalog`.
 */

export const iconLibrary = {
  current: '@phosphor-icons/react',
  target: '@phosphor-icons/react',
  migrationStatus: 'done' as const,
} as const;

/**
 * Icon catalog by functional category.
 * Each entry: name exported by @truchot/design-system/icons → Phosphor component it resolves to.
 */
export const iconCatalog = {
  actions: {
    Check: 'Check',
    Copy: 'Copy',
    Download: 'DownloadSimple',
    Edit: 'NotePencil',
    Filter: 'Funnel',
    FilterX: 'FunnelX',
    LogIn: 'SignIn',
    LogOut: 'SignOut',
    Pencil: 'PencilSimple',
    Plus: 'Plus',
    PlusCircle: 'PlusCircle',
    RefreshCw: 'ArrowsClockwise',
    RotateCcw: 'ArrowCounterClockwise',
    Save: 'FloppyDisk',
    Search: 'MagnifyingGlass',
    Send: 'PaperPlaneTilt',
    Trash2: 'Trash',
    Upload: 'UploadSimple',
    X: 'X',
  },
  navigation: {
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    ArrowUp: 'ArrowUp',
    ChevronDown: 'CaretDown',
    ChevronLeft: 'CaretLeft',
    ChevronRight: 'CaretRight',
    ChevronUp: 'CaretUp',
    ChevronsUpDown: 'CaretUpDown',
    ExternalLink: 'ArrowSquareOut',
    Home: 'House',
    MoreHorizontal: 'DotsThree',
    MoreVertical: 'DotsThreeVertical',
  },
  feedback: {
    AlertCircle: 'WarningCircle',
    AlertTriangle: 'Warning',
    Bell: 'Bell',
    CheckCircle: 'CheckCircle',
    HelpCircle: 'Question',
    Info: 'Info',
    Loader2: 'CircleNotch',
    XCircle: 'XCircle',
  },
  content: {
    BookOpen: 'BookOpen',
    Calendar: 'CalendarBlank',
    CalendarDays: 'CalendarDots',
    ChalkboardTeacher: 'ChalkboardTeacher',
    ClipboardCheck: 'ClipboardText',
    ClipboardList: 'ClipboardText',
    FileSignature: 'Signature',
    FileText: 'FileText',
    GraduationCap: 'GraduationCap',
    Hash: 'Hash',
    Image: 'Image',
    Link: 'Link',
    List: 'ListBullets',
    Tag: 'Tag',
    Video: 'VideoCamera',
  },
  users: {
    User: 'User',
    UserPlus: 'UserPlus',
    UserSearch: 'UserFocus',
    Users: 'Users',
    Building: 'BuildingOffice',
    Building2: 'BuildingOffice',
  },
  communication: {
    Inbox: 'Tray',
    Mail: 'Envelope',
    MailPlus: 'Envelope',
    Megaphone: 'Megaphone',
    MessageSquare: 'Chat',
    Phone: 'Phone',
  },
  data: {
    BarChart3: 'ChartBar',
    PieChart: 'ChartPie',
    TrendingDown: 'TrendDown',
    TrendingUp: 'TrendUp',
    Target: 'Target',
  },
  security: {
    Eye: 'Eye',
    EyeOff: 'EyeSlash',
    Lock: 'Lock',
    Shield: 'Shield',
  },
  layout: {
    GripHorizontal: 'DotsSix',
    GripVertical: 'DotsSixVertical',
    LayoutGrid: 'SquaresFour',
    Maximize2: 'ArrowsOut',
    Monitor: 'Monitor',
    PanelLeftIcon: 'Sidebar',
    Smartphone: 'DeviceMobile',
    Tablet: 'DeviceTablet',
  },
  media: {
    Captions: 'ClosedCaptioning',
    Music: 'MusicNotes',
    Pause: 'Pause',
    Play: 'Play',
    PlayCircle: 'PlayCircle',
    RectangleHorizontal: 'Rectangle',
  },
  formatting: {
    AlignCenter: 'TextAlignCenter',
    AlignLeft: 'TextAlignLeft',
    AlignRight: 'TextAlignRight',
    Bold: 'TextB',
    Italic: 'TextItalic',
    Type: 'TextT',
  },
  finance: {
    CreditCard: 'CreditCard',
    DollarSign: 'CurrencyDollar',
    Euro: 'CurrencyEur',
    Receipt: 'Receipt',
  },
  misc: {
    Award: 'Medal',
    Circle: 'Circle',
    Globe: 'Globe',
    GoogleLogo: 'GoogleLogo',
    Lightbulb: 'Lightbulb',
    MapPin: 'MapPin',
    Settings: 'Gear',
    Signature: 'Signature',
    SlidersHorizontal: 'SlidersHorizontal',
    Star: 'Star',
    ToggleLeft: 'ToggleLeft',
  },
} as const;

export type IconCatalog = typeof iconCatalog;
export type IconLibrary = typeof iconLibrary;
