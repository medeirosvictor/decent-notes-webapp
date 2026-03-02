// ===========================================
// CONSOLIDATED TYPES FILE
// ===========================================

// ===========================================
// SETTINGS / CUSTOMIZATION
// ===========================================
export type Theme = 'dark' | 'light'

export interface ModeColors {
  bg: string
  accent: string
  accentDim: string
}

export interface CustomColors {
  dark: ModeColors
  light: ModeColors
}

export interface SettingsContextValue {
  // Theme
  theme: Theme
  setTheme: (t: Theme) => void
  light: boolean

  // Visual
  crt: boolean
  setCrt: (c: boolean) => void
  customColors: CustomColors
  setModeColor: (mode: Theme, key: keyof ModeColors, value: string) => void
  resetColors: () => void

  // Sound
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void
  soundVolume: number
  setSoundVolume: (volume: number) => void

  // UI
  showHelpBox: boolean
  setShowHelpBox: (show: boolean) => void
  sidebarVisible: boolean
  setSidebarVisible: (show: boolean) => void
}

// ===========================================
// DATA MODELS
// ===========================================
export type EntryType = 'note' | 'todo' | 'habit'

export interface HabitData {
  repeatDays: string[]
  repeatHour: string
  timesCompleted: number
}

export interface Entry {
  id: string
  type: EntryType
  title: string
  description: string
  isDone: boolean
  isHabit: boolean
  habitData?: HabitData
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T> {
  data: T
  success: boolean
  error?: string
}

// ===========================================
// KEYBOARD NAVIGATION
// ===========================================
export type NavigationMode = 'idle' | 'todos' | 'sidebar' | 'typing' | 'editing'

export type SectionId = 'home' | 'note' | 'list' | 'settings'

export interface KeyboardNavContextValue {
  mode: NavigationMode
  setMode: (mode: NavigationMode) => void
  sectionId: SectionId
  setSectionId: (id: SectionId) => void
  entrySelectedIndex: number
  setEntrySelectedIndex: (index: number) => void
  sidebarSelectedIndex: number
  setSidebarSelectedIndex: (index: number) => void
  savedEntryIndex: number
  setSavedEntryIndex: (index: number) => void
  savedSidebarIndex: number
  setSavedSidebarIndex: (index: number) => void
  sidebarVisible: boolean
  setSidebarVisible: (show: boolean) => void
  registerLayer: (reg: KeyboardLayerRegistration) => () => void
}

export interface KeyboardNavCallbacks {
  onEnter?: () => void
  onSpace?: () => void
  onDelete?: () => void
  onEscape?: () => void
  onBackspace?: () => void
  onArrowUp?: () => void
  onArrowDown?: () => void
  onArrowLeft?: () => void
  onArrowRight?: () => void
  onType?: (char: string) => void
}

// ===========================================
// KEYBOARD LAYER DISPATCHER
// ===========================================
export type KeyboardLayer =
  | 'modal'
  | 'entryEditor'
  | 'searchModal'
  | 'commandPalette'
  | 'typing'
  | 'editing'
  | 'navigation'

export interface KeyboardLayerRegistration {
  layer: KeyboardLayer
  isActive: boolean
  handler: (e: KeyboardEvent) => boolean
}

// ===========================================
// COMMAND PALETTE
// ===========================================
export type CommandScope = 'home' | 'note' | 'list' | 'settings' | 'global'

export interface Command {
  id: string
  title: string
  description?: string
  keywords: string[]
  scope: CommandScope[]
  action: () => void
}

export interface CommandPaletteContextValue {
  isOpen: boolean
  searchQuery: string
  selectedIndex: number
  filteredCommands: Command[]
  openPalette: () => void
  closePalette: () => void
  setSearchQuery: (query: string) => void
  executeSelected: () => void
  navigateSelection: (direction: 'up' | 'down') => void
  openEntryEditor: (initialContent?: string) => void
  openSearchInterface: () => void
  searchModalOpen: boolean
  openSearchModal: () => void
  closeSearchModal: () => void
  registerNavigation: (navigate: (path: string) => void) => void
}

// ===========================================
// NOTE EDITOR
// ===========================================
export interface EntryEditorContextValue {
  isOpen: boolean
  initialContent: string
  initialTitle: string
  editingEntry: Entry | null
  isTypingEntry: boolean
  openEditor: (content?: string, entry?: Entry) => void
  closeEditor: () => void
  saveEntry: (content: string, title: string) => void
  registerNavigate: (nav: (path: string) => void) => void
  setIsTypingEntryState: (typing: boolean) => void
}

// ===========================================
// MODAL
// ===========================================
export interface ModalContextValue {
  isOpen: boolean
  content: React.ReactNode | null
  openModal: (content: React.ReactNode) => void
  closeModal: () => void
}

// ===========================================
// UI
// ===========================================
export interface NavItem {
  id: string
  label: string
  href?: string
  icon?: React.ReactNode
  action?: () => void
}
