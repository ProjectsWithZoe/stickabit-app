import type { StickerKind } from '@/domain/types';

const paths: Record<StickerKind | 'back', React.ReactNode> = {
  pay: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></>,
  save: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  skip: <><circle cx="12" cy="12" r="9" /><path d="M6 6l12 12" /></>,
  hard: <path d="M7 17a4 4 0 010-8 5 5 0 019.6 1.2A3.5 3.5 0 0117 17z" />,
  step: <path d="M5 13l5 5L20 7" />,
  back: <path d="M15 5l-7 7 7 7" />,
};

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
