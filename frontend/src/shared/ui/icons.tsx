import { BellIcon as BellBold } from "@solar-icons/react/bold/bell";
import { BookmarkIcon as BookmarkBold } from "@solar-icons/react/bold/bookmark";
import { ChatRoundIcon as ReplyBold } from "@solar-icons/react/bold/chat-round";
import { CompassIcon as CompassBold } from "@solar-icons/react/bold/compass";
import { DocumentTextIcon as PostBold } from "@solar-icons/react/bold/document-text";
import { GalleryIcon as GalleryBold } from "@solar-icons/react/bold/gallery";
import { HeartIcon as HeartBold } from "@solar-icons/react/bold/heart";
import { HomeIcon as HomeBold } from "@solar-icons/react/bold/home";
import { LetterIcon as LetterBold } from "@solar-icons/react/bold/letter";
import { QuoteIcon as QuoteBold } from "@solar-icons/react/bold/quote";
import { RepeatIcon as RepeatBold } from "@solar-icons/react/bold/repeat";
import { SettingsIcon as SettingsBold } from "@solar-icons/react/bold/settings";
import { UserRoundedIcon as UserBold } from "@solar-icons/react/bold/user-rounded";
import { VolumeLoudIcon as VolumeBold } from "@solar-icons/react/bold/volume-loud";
import { AddIcon } from "@solar-icons/react/linear/add";
import { AltArrowDownIcon } from "@solar-icons/react/linear/alt-arrow-down";
import { AltArrowLeftIcon } from "@solar-icons/react/linear/alt-arrow-left";
import { AltArrowRightIcon } from "@solar-icons/react/linear/alt-arrow-right";
import { AltArrowUpIcon } from "@solar-icons/react/linear/alt-arrow-up";
import { ArrowLeftIcon } from "@solar-icons/react/linear/arrow-left";
import { ArrowRightIcon } from "@solar-icons/react/linear/arrow-right";
import { BellIcon } from "@solar-icons/react/linear/bell";
import { BookmarkIcon } from "@solar-icons/react/linear/bookmark";
import { CalendarIcon } from "@solar-icons/react/linear/calendar";
import { ChatRoundIcon } from "@solar-icons/react/linear/chat-round";
import { ChatRoundDotsIcon } from "@solar-icons/react/linear/chat-round-dots";
import { CheckIcon } from "@solar-icons/react/linear/check";
import { CloseIcon } from "@solar-icons/react/linear/close";
import { CompassIcon } from "@solar-icons/react/linear/compass";
import { DocumentTextIcon } from "@solar-icons/react/linear/document-text";
import { GalleryIcon } from "@solar-icons/react/linear/gallery";
import { HamburgerMenuIcon } from "@solar-icons/react/linear/hamburger-menu";
import { HeartIcon } from "@solar-icons/react/linear/heart";
import { HomeIcon } from "@solar-icons/react/linear/home";
import { LetterIcon } from "@solar-icons/react/linear/letter";
import { LinkRoundIcon } from "@solar-icons/react/linear/link-round";
import { Logout2Icon } from "@solar-icons/react/linear/logout-2";
import { MagnifierIcon } from "@solar-icons/react/linear/magnifier";
import { MaximizeIcon } from "@solar-icons/react/linear/maximize";
import { MenuDotsIcon } from "@solar-icons/react/linear/menu-dots";
import { MinimizeIcon } from "@solar-icons/react/linear/minimize";
import { MoonIcon } from "@solar-icons/react/linear/moon";
import { MusicNotesIcon } from "@solar-icons/react/linear/music-notes";
import { PaperclipRoundedIcon } from "@solar-icons/react/linear/paperclip-rounded";
import { PenIcon } from "@solar-icons/react/linear/pen";
import { PenNewSquareIcon } from "@solar-icons/react/linear/pen-new-square";
import { Plane2Icon } from "@solar-icons/react/linear/plane-2";
import { PlayIcon } from "@solar-icons/react/linear/play";
import { QuoteIcon } from "@solar-icons/react/linear/quote";
import { RefreshIcon } from "@solar-icons/react/linear/refresh";
import { RepeatIcon } from "@solar-icons/react/linear/repeat";
import { SettingsIcon } from "@solar-icons/react/linear/settings";
import { SquareArrowRightUpIcon } from "@solar-icons/react/linear/square-arrow-right-up";
import { SunIcon } from "@solar-icons/react/linear/sun";
import { TrashBinMinimalisticIcon } from "@solar-icons/react/linear/trash-bin-minimalistic";
import { UserRoundedIcon } from "@solar-icons/react/linear/user-rounded";
import { VolumeCrossIcon } from "@solar-icons/react/linear/volume-cross";
import { VolumeLoudIcon } from "@solar-icons/react/linear/volume-loud";

const icons = {
  home: HomeIcon,
  compass: CompassIcon,
  bell: BellIcon,
  mail: LetterIcon,
  message: ChatRoundDotsIcon,
  bookmark: BookmarkIcon,
  heart: HeartIcon,
  person: UserRoundedIcon,
  plus: AddIcon,
  search: MagnifierIcon,
  arrow: ArrowRightIcon,
  back: ArrowLeftIcon,
  chevron: AltArrowRightIcon,
  chevronLeft: AltArrowLeftIcon,
  chevronUp: AltArrowUpIcon,
  chevronDown: AltArrowDownIcon,
  play: PlayIcon,
  audio: MusicNotesIcon,
  external: SquareArrowRightUpIcon,
  settings: SettingsIcon,
  exit: Logout2Icon,
  menu: HamburgerMenuIcon,
  close: CloseIcon,
  repost: RepeatIcon,
  reply: ChatRoundIcon,
  quote: QuoteIcon,
  pen: PenIcon,
  write: PenNewSquareIcon,
  trash: TrashBinMinimalisticIcon,
  clip: PaperclipRoundedIcon,
  more: MenuDotsIcon,
  post: DocumentTextIcon,
  image: GalleryIcon,
  check: CheckIcon,
  calendar: CalendarIcon,
  link: LinkRoundIcon,
  refresh: RefreshIcon,
  send: Plane2Icon,
  sun: SunIcon,
  moon: MoonIcon,
  volume: VolumeLoudIcon,
  volumeOff: VolumeCrossIcon,
  maximize: MaximizeIcon,
  minimize: MinimizeIcon,
};

export type IconName = keyof typeof icons;

const selected: Partial<Record<IconName, typeof HomeIcon>> = {
  home: HomeBold,
  compass: CompassBold,
  bell: BellBold,
  mail: LetterBold,
  bookmark: BookmarkBold,
  heart: HeartBold,
  person: UserBold,
  settings: SettingsBold,
  repost: RepeatBold,
  reply: ReplyBold,
  quote: QuoteBold,
  post: PostBold,
  image: GalleryBold,
  volume: VolumeBold,
};

export function Icon({
  name,
  size = 21,
  active = false,
  className,
}: {
  name: IconName;
  size?: number;
  active?: boolean;
  className?: string;
}) {
  const Glyph = active ? (selected[name] ?? icons[name]) : icons[name];
  // Solar defaults to 1em. Keep CSS width/height overrides for compact controls.
  return (
    <Glyph
      className={className}
      style={{ fontSize: size }}
      aria-hidden="true"
      focusable="false"
      data-icon={name}
      data-variant={active ? "selected" : "outline"}
    />
  );
}
