import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';

export interface TagConfig {
  icon: string;
  color: string;
  i18nKey: string;
  bgColor?: string;
}

export const TAG_CONFIG: Record<AnnouncementTag, TagConfig> = {
  [AnnouncementTag.PVP]: { icon: 'swords', color: 'red', i18nKey: 'announcement.tags.pvp' },
  [AnnouncementTag.PVE]: { icon: 'cruelty_free', color: 'blue', i18nKey: 'announcement.tags.pve' },
  [AnnouncementTag.RP]: {
    icon: 'comedy_mask',
    color: 'purple',
    i18nKey: 'announcement.tags.rp',
  },
  [AnnouncementTag.RANKED]: {
    icon: 'trophy',
    color: 'yellow',
    i18nKey: 'announcement.tags.ranked',
  },
  [AnnouncementTag.SPEEDRUN]: {
    icon: 'bolt',
    color: 'cyan',
    i18nKey: 'announcement.tags.speedrun',
  },
  [AnnouncementTag.CASUAL]: {
    icon: 'sentiment_excited',
    color: 'green',
    i18nKey: 'announcement.tags.casual',
  },
  [AnnouncementTag.COMPETITIVE]: {
    icon: 'military_tech',
    color: 'orange',
    i18nKey: 'announcement.tags.competitive',
  },

  [AnnouncementTag.BEGINNERS]: {
    icon: 'psychiatry',
    color: 'green',
    i18nKey: 'announcement.tags.beginners',
  },
  [AnnouncementTag.EXPERIENCED]: {
    icon: 'crown',
    color: 'purple',
    i18nKey: 'announcement.tags.experienced',
  },
  [AnnouncementTag.TRY_HARD]: {
    icon: 'local_fire_department',
    color: 'red',
    i18nKey: 'announcement.tags.tryHard',
  },
  [AnnouncementTag.COACHING_WELCOME]: {
    icon: 'sports',
    color: 'blue',
    i18nKey: 'announcement.tags.coachingWelcome',
  },
  [AnnouncementTag.COMPLETIONIST]: {
    icon: 'stars',
    color: 'yellow',
    i18nKey: 'announcement.tags.completionist',
  },

  [AnnouncementTag.MIC_REQUIRED]: {
    icon: 'mic',
    color: 'cyan',
    i18nKey: 'announcement.tags.micRequired',
  },
  [AnnouncementTag.STREAMER_MODE]: {
    icon: 'videocam',
    color: 'pink',
    i18nKey: 'announcement.tags.streamerMode',
  },

  [AnnouncementTag.CHILL]: {
    icon: 'self_improvement',
    color: 'blue',
    i18nKey: 'announcement.tags.chill',
  },
} as const;

export function getTagConfig(tag: AnnouncementTag): TagConfig {
  return TAG_CONFIG[tag];
}

export function getTagIcon(tag: AnnouncementTag | string): string {
  return TAG_CONFIG[tag as AnnouncementTag]?.icon || 'help';
}

export function getTagColor(tag: AnnouncementTag | string): string {
  return TAG_CONFIG[tag as AnnouncementTag]?.color || 'blue';
}
export function getTagI18nKey(tag: AnnouncementTag | string): string | undefined {
  return TAG_CONFIG[tag as AnnouncementTag]?.i18nKey || undefined;
}
