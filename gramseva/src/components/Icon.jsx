import React from 'react'
import {
  // Navigation & UI
  Home, Menu, X, ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  Search, Filter, Settings, HelpCircle, Bell, User, LogOut,
  
  // Actions
  Plus, Edit, Trash2, Save, Send, Upload, Download, Copy, Check, AlertCircle,
  AlertTriangle, Info, XCircle, CheckCircle, Clock, Calendar, MapPin,
  
  // Complaint categories (professional icons)
  Droplets, // Water
  Waves, // Sewage/Drainage
  Zap, // Electricity
  Construction, // Roads/Infrastructure
  Heart, // Health/Sanitation
  Trash, // Garbage/Waste
  TreePine, // Parks/Environment
  Building2, // Buildings/Property
  Car, // Traffic/Transport
  Lightbulb, // Street Lights
  
  // Status & Priority
  Flag, TrendingUp, TrendingDown, Activity, BarChart3, PieChart,
  FileText, Folder, Archive, Eye, EyeOff, Lock, Unlock, Shield,
  
  // Communication
  Phone, Mail, MessageSquare, Mic, Volume2, VolumeX,
  
  // Location & Map
  Map, Navigation, Compass, Globe,
  
  // Data & Analytics
  Database, Server, HardDrive, Cpu, Gauge, Target,
  
  // Users & Roles
  Users, UserCheck, UserX, UserPlus, Badge,
  
  // Documents
  FileCheck, FileClock, FileWarning, FileX, Paperclip,
  
  // Misc
  RefreshCw, Loader2, MoreVertical, MoreHorizontal, ExternalLink,
  Maximize2, Minimize2, ZoomIn, ZoomOut, Languages, Accessibility,
} from 'lucide-react'

/**
 * Icon component - wrapper for Lucide React icons
 * Provides consistent sizing, colors, and accessibility
 */

const ICON_MAP = {
  // Navigation
  home: Home,
  menu: Menu,
  close: X,
  back: ChevronLeft,
  forward: ChevronRight,
  down: ChevronDown,
  up: ChevronUp,
  search: Search,
  filter: Filter,
  settings: Settings,
  help: HelpCircle,
  notification: Bell,
  user: User,
  logout: LogOut,
  
  // Actions
  add: Plus,
  edit: Edit,
  delete: Trash2,
  save: Save,
  send: Send,
  upload: Upload,
  download: Download,
  copy: Copy,
  check: Check,
  alert: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  error: XCircle,
  success: CheckCircle,
  clock: Clock,
  calendar: Calendar,
  location: MapPin,
  
  // Categories
  water: Droplets,
  sewage: Waves,
  electricity: Zap,
  roads: Construction,
  health: Heart,
  garbage: Trash,
  environment: TreePine,
  building: Building2,
  traffic: Car,
  streetlight: Lightbulb,
  
  // Status
  flag: Flag,
  trending_up: TrendingUp,
  trending_down: TrendingDown,
  activity: Activity,
  chart: BarChart3,
  pie: PieChart,
  document: FileText,
  folder: Folder,
  archive: Archive,
  view: Eye,
  hide: EyeOff,
  lock: Lock,
  unlock: Unlock,
  shield: Shield,
  
  // Communication
  phone: Phone,
  email: Mail,
  message: MessageSquare,
  mic: Mic,
  audio: Volume2,
  mute: VolumeX,
  
  // Map
  map: Map,
  navigate: Navigation,
  compass: Compass,
  globe: Globe,
  
  // Data
  database: Database,
  server: Server,
  storage: HardDrive,
  processor: Cpu,
  gauge: Gauge,
  target: Target,
  
  // Users
  users: Users,
  user_check: UserCheck,
  user_x: UserX,
  user_add: UserPlus,
  badge: Badge,
  
  // Files
  file_check: FileCheck,
  file_clock: FileClock,
  file_warning: FileWarning,
  file_x: FileX,
  attach: Paperclip,
  
  // Misc
  refresh: RefreshCw,
  loading: Loader2,
  more_vertical: MoreVertical,
  more_horizontal: MoreHorizontal,
  external: ExternalLink,
  maximize: Maximize2,
  minimize: Minimize2,
  zoom_in: ZoomIn,
  zoom_out: ZoomOut,
  language: Languages,
  accessibility: Accessibility,
}

export default function Icon({ 
  name, 
  size = 20, 
  className = '', 
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden = false,
  ...props 
}) {
  const IconComponent = ICON_MAP[name]
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in icon map`)
    return null
  }
  
  return (
    <IconComponent
      size={size}
      className={className}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      strokeWidth={2}
      {...props}
    />
  )
}

// Export icon names for autocomplete/validation
export const ICON_NAMES = Object.keys(ICON_MAP)

// Convenience exports for common icon sizes
export const IconSm = (props) => <Icon size={16} {...props} />
export const IconMd = (props) => <Icon size={20} {...props} />
export const IconLg = (props) => <Icon size={24} {...props} />
export const IconXl = (props) => <Icon size={32} {...props} />
