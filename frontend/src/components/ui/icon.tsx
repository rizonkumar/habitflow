import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  Add01Icon,
  AlarmClockIcon,
  Alert02Icon,
  Archive02Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Book02Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckListIcon,
  CodeIcon,
  CommandIcon,
  ComputerIcon,
  Delete02Icon,
  Download04Icon,
  DragDropVerticalIcon,
  DropletIcon,
  Dumbbell01Icon,
  FilterHorizontalIcon,
  FireIcon,
  Flag02Icon,
  Folder01Icon,
  GithubIcon,
  HeartCheckIcon,
  Home07Icon,
  InboxIcon,
  KanbanIcon,
  Leaf01Icon,
  LockPasswordIcon,
  Logout03Icon,
  Mail01Icon,
  Menu01Icon,
  Moon02Icon,
  MoreHorizontalIcon,
  MusicNote01Icon,
  PauseIcon,
  Pen01Icon,
  PencilEdit02Icon,
  PlayIcon,
  RefreshIcon,
  RepeatIcon,
  RunningShoesIcon,
  Search01Icon,
  Settings02Icon,
  SidebarLeft01Icon,
  SleepingIcon,
  SpoonAndForkIcon,
  StopIcon,
  StopWatchIcon,
  Sun03Icon,
  Tag01Icon,
  Target02Icon,
  Tick02Icon,
  UserAdd01Icon,
  UserGroupIcon,
  ViewIcon,
  ViewOffIcon,
  WeightScale01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/cn";

/**
 * The app's icon set: Hugeicons stroke icons on one 24px grid, rendered at
 * a 1.6 stroke everywhere. Components ask for icons by meaning ("delete"),
 * never by vendor name, so the set can be swapped in one file.
 */
export const icons = {
  activity: Activity01Icon,
  add: Add01Icon,
  alarm: AlarmClockIcon,
  alert: Alert02Icon,
  archive: Archive02Icon,
  arrowLeft: ArrowLeft01Icon,
  arrowRight: ArrowRight01Icon,
  board: KanbanIcon,
  book: Book02Icon,
  calendar: Calendar03Icon,
  check: Tick02Icon,
  chevronDown: ArrowDown01Icon,
  close: Cancel01Icon,
  code: CodeIcon,
  command: CommandIcon,
  delete: Delete02Icon,
  diet: SpoonAndForkIcon,
  download: Download04Icon,
  drag: DragDropVerticalIcon,
  dumbbell: Dumbbell01Icon,
  edit: PencilEdit02Icon,
  external: ArrowUpRight01Icon,
  filter: FilterHorizontalIcon,
  flag: Flag02Icon,
  focus: StopWatchIcon,
  folder: Folder01Icon,
  github: GithubIcon,
  habits: Target02Icon,
  health: HeartCheckIcon,
  heart: HeartCheckIcon,
  home: Home07Icon,
  inbox: InboxIcon,
  leaf: Leaf01Icon,
  lock: LockPasswordIcon,
  logout: Logout03Icon,
  mail: Mail01Icon,
  menu: Menu01Icon,
  monitor: ComputerIcon,
  moon: Moon02Icon,
  more: MoreHorizontalIcon,
  music: MusicNote01Icon,
  pause: PauseIcon,
  pen: Pen01Icon,
  play: PlayIcon,
  refresh: RefreshIcon,
  repeat: RepeatIcon,
  run: RunningShoesIcon,
  search: Search01Icon,
  settings: Settings02Icon,
  sidebar: SidebarLeft01Icon,
  sleep: SleepingIcon,
  stop: StopIcon,
  streak: FireIcon,
  sun: Sun03Icon,
  tag: Tag01Icon,
  todos: CheckListIcon,
  userAdd: UserAdd01Icon,
  users: UserGroupIcon,
  view: ViewIcon,
  viewOff: ViewOffIcon,
  water: DropletIcon,
  weight: WeightScale01Icon,
} as const;

export type IconName = keyof typeof icons;

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
  /** Give a label only when the icon stands alone and carries meaning. */
  label?: string;
};

export const Icon = ({ name, size = 16, className, style, strokeWidth = 1.6, label }: IconProps) => (
  <HugeiconsIcon
    icon={icons[name]}
    size={size}
    strokeWidth={strokeWidth}
    className={cn("shrink-0", className)}
    style={style}
    aria-hidden={label ? undefined : true}
    aria-label={label}
    role={label ? "img" : undefined}
  />
);
