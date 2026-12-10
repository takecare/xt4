/** Shared content types. Content lives in data files; components only render it. */

export type ReferenceGroupId = 'image' | 'exposure' | 'focus' | 'stabilisation' | 'colour' | 'customise';

export interface SettingCard {
  id: string;
  group: ReferenceGroupId;
  /** Setting name as the camera shows it. */
  name: string;
  /** Menu path, camera spelling, " > " separated. Physical controls are described in plain words. */
  path: string;
  what: string;
  why: string;
  start: string;
  /** Options as the camera lists them. */
  options?: string[];
  /** Extra detail shown in the collapsible "More" section. */
  detail?: string[];
  /** Set when a name or path could not be confirmed in the official manual. */
  unconfirmed?: string;
  keywords?: string[];
}

export interface ReferenceGroup {
  id: ReferenceGroupId;
  title: string;
  lead: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  /** Card the item is about, for a jump link. */
  card?: string;
}
