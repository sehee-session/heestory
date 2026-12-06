import {
  ArrowDown01Icon,
  ArrowDown10Icon,
  ArrowDownIcon,
  ArrowUpIcon,
  BoldIcon,
  CheckIcon,
  ChevronDownIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  ClipboardCheckIcon,
  ClipboardIcon,
  CodeIcon,
  EyeIcon,
  FilePenIcon,
  FileTextIcon,
  ImageIcon,
  InfoIcon,
  ItalicIcon,
  LibraryIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MoonIcon,
  MoveRightIcon,
  PenLineIcon,
  RssIcon,
  SaveIcon,
  SettingsIcon,
  StrikethroughIcon,
  SunIcon,
  TableIcon,
  TrashIcon,
  TriangleAlertIcon,
  UserXIcon,
  XIcon,
} from 'lucide-react';

const ICON_LIST = {
  signOut: LogOutIcon,
  preview: EyeIcon,
  save: SaveIcon,
  write: PenLineIcon,
  edit: FilePenIcon,
  delete: TrashIcon,
  image: ImageIcon,
  latest: RssIcon,
  lightmode: SunIcon,
  darkmode: MoonIcon,
  close: XIcon,
  settings: SettingsIcon,
  series: LibraryIcon,
  story: FileTextIcon,
  next: MoveRightIcon,
  up: ArrowUpIcon,
  down: ArrowDownIcon,
  sortAsc: ArrowDown01Icon,
  sortDesc: ArrowDown10Icon,
  expand: ChevronDownIcon,
  check: CheckIcon,

  withdrawal: UserXIcon,

  error: CircleAlertIcon,
  empty: FileTextIcon,

  copy: ClipboardIcon,
  copy_success: ClipboardCheckIcon,
  bold: BoldIcon,
  code: CodeIcon,
  italic: ItalicIcon,
  link: LinkIcon,
  ul: ListIcon,
  ol: ListOrderedIcon,
  lineThrough: StrikethroughIcon,
  table: TableIcon,

  toast_success: CheckCircle2Icon,
  toast_error: CircleAlertIcon,
  toast_info: InfoIcon,
  toast_warning: TriangleAlertIcon,
  toast_loader: LoaderCircleIcon,
};

export const Icon = ({
  icon,
  size,
  ...props
}: {
  icon: keyof typeof ICON_LIST;
  size?: number;
} & React.ComponentProps<'svg'>) => {
  const IconComponent = ICON_LIST[icon];

  return IconComponent ? <IconComponent size={size} {...props} /> : null;
};
