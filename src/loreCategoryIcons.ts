import { t } from './localization'
export const LORE_CATEGORY_ICONS = [
  { value: 'person', label: t("messages.loreCategoryIcons.character.person"), iconClass: 'ti-user' },
  { value: 'people', label: t("messages.loreCategoryIcons.group.culture.species"), iconClass: 'ti-users' },
  { value: 'crown', label: t("messages.loreCategoryIcons.ruler.nobility"), iconClass: 'ti-crown' },
  { value: 'shield', label: t("messages.loreCategoryIcons.faction.organization"), iconClass: 'ti-shield' },
  { value: 'flag', label: t("messages.loreCategoryIcons.nation"), iconClass: 'ti-flag' },
  { value: 'world', label: t("messages.loreCategoryIcons.world"), iconClass: 'ti-world' },
  { value: 'map', label: t("messages.loreCategoryIcons.region.landmass"), iconClass: 'ti-map' },
  { value: 'mountain', label: t("messages.loreCategoryIcons.natural.location"), iconClass: 'ti-mountain' },
  { value: 'city', label: t("messages.loreCategoryIcons.city.settlement"), iconClass: 'ti-building-community' },
  { value: 'building', label: t("messages.loreCategoryIcons.building"), iconClass: 'ti-building' },
  { value: 'home', label: t("messages.loreCategoryIcons.home"), iconClass: 'ti-home' },
  { value: 'castle', label: t("messages.loreCategoryIcons.castle.fortress"), iconClass: 'ti-building-castle' },
  { value: 'weapon', label: t("messages.loreCategoryIcons.weapon.conflict"), iconClass: 'ti-sword' },
  { value: 'item', label: t("messages.loreCategoryIcons.item.artifact"), iconClass: 'ti-diamond' },
  { value: 'creature', label: t("messages.loreCategoryIcons.creature.animal"), iconClass: 'ti-paw' },
  { value: 'magic', label: t("messages.loreCategoryIcons.magic.spell"), iconClass: 'ti-sparkles' },
  { value: 'book', label: t("messages.loreCategoryIcons.history.religion.lore"), iconClass: 'ti-book' },
  { value: 'event', label: t("messages.loreCategoryIcons.era.event"), iconClass: 'ti-calendar-event' },
  { value: 'nature', label: t("messages.loreCategoryIcons.flora.ecosystem"), iconClass: 'ti-tree' },
  { value: 'science', label: t("messages.loreCategoryIcons.science.substance"), iconClass: 'ti-flask' },
  { value: 'language', label: t("messages.loreCategoryIcons.language"), iconClass: 'ti-language' },
  { value: 'mystery', label: t("messages.loreCategoryIcons.mystery.uncategorized"), iconClass: 'ti-help-circle' },
] as const

export type LoreCategoryIcon = typeof LORE_CATEGORY_ICONS[number]['value']

export function getLoreCategoryIconClass(icon: LoreCategoryIcon | undefined) {
  return LORE_CATEGORY_ICONS.find(option => option.value === icon)?.iconClass
}
