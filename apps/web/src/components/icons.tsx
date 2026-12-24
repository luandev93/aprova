import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ children, size = 20, ...props }: IconProps & { children: React.ReactNode }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>;
}

export const PrinterIcon = (props: IconProps) => <Base {...props}><path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/><path d="M17 12h.01"/></Base>;
export const BookIcon = (props: IconProps) => <Base {...props}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22"/><path d="M8 7h8M8 11h7"/></Base>;
export const ListIcon = (props: IconProps) => <Base {...props}><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></Base>;
export const ChartIcon = (props: IconProps) => <Base {...props}><path d="M4 19V5"/><path d="M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/></Base>;
export const TargetIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M22 12h-3M12 22v-3M2 12h3"/></Base>;
export const TimerIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 3h6M12 2v2"/></Base>;
export const UserIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="8" r="3"/><path d="M5 21a7 7 0 0 1 14 0"/></Base>;
export const SettingsIcon = (props: IconProps) => <Base {...props}><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1a2 2 0 1 1-2.8 2.8l-.1-.1M4.6 9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1M15 4.6l.1-.1a2 2 0 1 1 2.8 2.8l-.1-.1M9 19.4l-.1.1a2 2 0 1 1-2.8-2.8l-.1-.1M4 12H2M22 12h-2M12 2v2M12 20v2"/></Base>;
export const SunIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></Base>;
export const MoonIcon = (props: IconProps) => <Base {...props}><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/></Base>;
export const MonitorIcon = (props: IconProps) => <Base {...props}><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></Base>;
export const DownloadIcon = (props: IconProps) => <Base {...props}><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></Base>;
export const CloudIcon = (props: IconProps) => <Base {...props}><path d="M6 18h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7 8.5 4.5 4.5 0 0 0 6 18Z"/></Base>;
export const CheckIcon = (props: IconProps) => <Base {...props}><path d="m5 12 4 4L19 6"/></Base>;
export const LockIcon = (props: IconProps) => <Base {...props}><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></Base>;
export const ChevronRightIcon = (props: IconProps) => <Base {...props}><path d="m9 18 6-6-6-6"/></Base>;
export const ChevronLeftIcon = (props: IconProps) => <Base {...props}><path d="m15 18-6-6 6-6"/></Base>;
export const MenuIcon = (props: IconProps) => <Base {...props}><path d="M4 6h16M4 12h16M4 18h16"/></Base>;
export const LogOutIcon = (props: IconProps) => <Base {...props}><path d="M10 17l5-5-5-5M15 12H3M21 5v14"/></Base>;
export const ImageIcon = (props: IconProps) => <Base {...props}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 2-2 6 6"/></Base>;
export const PlayIcon = (props: IconProps) => <Base {...props}><path d="m8 5 11 7-11 7z"/></Base>;
export const PauseIcon = (props: IconProps) => <Base {...props}><path d="M8 5v14M16 5v14"/></Base>;
export const RotateIcon = (props: IconProps) => <Base {...props}><path d="M20 11a8 8 0 1 0 2 5"/><path d="M20 5v6h-6"/></Base>;
export const VolumeIcon = (props: IconProps) => <Base {...props}><path d="M11 5 6.5 9H3v6h3.5L11 19Z"/><path d="M15 9.5a4 4 0 0 1 0 5M17.8 6.8a7.5 7.5 0 0 1 0 10.4"/></Base>;
export const VolumeOffIcon = (props: IconProps) => <Base {...props}><path d="M11 5 6.5 9H3v6h3.5L11 19Z"/><path d="m16 10 5 5M21 10l-5 5"/></Base>;
export const UserPlusIcon = (props: IconProps) => <Base {...props}><circle cx="9" cy="8" r="3"/><path d="M3 21a6 6 0 0 1 12 0"/><path d="M19 8v6M16 11h6"/></Base>;
export const MailIcon = (props: IconProps) => <Base {...props}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></Base>;
export const EyeIcon = (props: IconProps) => <Base {...props}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></Base>;
export const EyeOffIcon = (props: IconProps) => <Base {...props}><path d="M3 3l18 18"/><path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.4 4.2M6.6 6.6C4 8.3 2 12 2 12s4 7 10 7a9.6 9.6 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></Base>;
export const AlertCircleIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/></Base>;
export const ShareIcon = (props: IconProps) => <Base {...props}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5 15.4 6.5M8.6 13.5 15.4 17.5"/></Base>;
export const MessageCircleIcon = (props: IconProps) => <Base {...props}><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.3 0-2.5-.3-3.6-.8L3 21l1.3-5.4A8.5 8.5 0 1 1 21 12Z"/></Base>;
export const HeadsetSupportIcon = (props: IconProps) => <Base {...props}><path d="M4 13V10a8 8 0 0 1 16 0v3"/><path d="M4 12.5H2.8A1.8 1.8 0 0 0 1 14.3v2.4a1.8 1.8 0 0 0 1.8 1.8H5v-6Z"/><path d="M20 12.5h1.2a1.8 1.8 0 0 1 1.8 1.8v2.4a1.8 1.8 0 0 1-1.8 1.8H19v-6Z"/><path d="M5 18.5c.8 2 2.8 3 5.2 3H13"/><circle cx="15.5" cy="21.5" r="1.5"/><path d="M8 7.5c1-1 2.3-1.5 4-1.5"/></Base>;
export const AwardIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="8" r="6"/><path d="m9 13.5-1.5 7L12 18l4.5 2.5-1.5-7"/></Base>;

export const LanguageIcon = (props: IconProps) => <Base {...props}><path d="M5 6h14M5 10h9M5 14h7"/><path d="M15 14h4v4a2 2 0 0 1-2 2h-2v-6ZM5 14h4v4a2 2 0 0 1-2 2H5v-6Z"/></Base>;
export const ComputerCodeIcon = (props: IconProps) => <Base {...props}><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M9 8l-2 2 2 2M15 8l2 2-2 2"/></Base>;
export const CommunityHealthIcon = (props: IconProps) => <Base {...props}><circle cx="8" cy="8" r="2.5"/><circle cx="16.5" cy="9" r="2"/><path d="M3.5 19a4.5 4.5 0 0 1 9 0M13 18a3.5 3.5 0 0 1 7 0"/><path d="M12 3v4M10 5h4"/></Base>;
export const PublicHealthIcon = (props: IconProps) => <Base {...props}><path d="M12 3 5 6v5c0 4.6 2.9 8.1 7 10 4.1-1.9 7-5.4 7-10V6l-7-3Z"/><path d="M12 8v7M8.5 11.5h7"/></Base>;
export const NursingIcon = (props: IconProps) => <Base {...props}><circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M7.5 12h9"/></Base>;
export const LegalScaleIcon = (props: IconProps) => <Base {...props}><path d="M12 3v14M7 21h10"/><path d="M4 7h16"/><path d="M4 7 2 11a2.4 2.4 0 0 0 4 0Z"/><path d="M20 7 18 11a2.4 2.4 0 0 0 4 0Z"/></Base>;

export const PencilIcon = (props: IconProps) => <Base {...props}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></Base>;
export const TrashIcon = (props: IconProps) => <Base {...props}><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></Base>;
export const UserXIcon = (props: IconProps) => <Base {...props}><circle cx="9" cy="8" r="3"/><path d="M3 21a6 6 0 0 1 12 0M17 9l5 5M22 9l-5 5"/></Base>;
