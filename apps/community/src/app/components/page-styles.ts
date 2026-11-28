const button = "inline-flex items-center justify-center gap-2.5 rounded-md px-4 py-2.5 text-[13px] font-[650]";
export const primaryButton = button + " bg-green text-white hover:brightness-[.94]";
export const secondaryButton = button + " border border-[#bfc9bb] bg-paper text-green hover:brightness-[.94]";
export const actionText = "text-[12px] font-[650] text-green";
export const actionLink = actionText + " flex items-center gap-[7px]";
export const textButton = actionLink + " p-1";
export const actions = "flex flex-wrap items-center gap-[9px]";

const header = "mb-3.5 flex justify-between gap-3";
export const sectionHeader = header + " items-center";
export const servingHeader = header + " items-end";
export const sectionTitle = "text-[clamp(26px,2.3vw,35px)] tracking-[-.045em] mobile:text-[29px]";
export const toolbar = "mb-6 flex flex-wrap items-center justify-between gap-3";
export const iconTile = "grid size-9 place-items-center rounded-[50%] border border-[#cfd9c9] bg-[#e5eadf] text-green";
export const emptyState = "rounded-[10px] border border-rule bg-[#f2f4ec] p-8 [&>svg]:text-green";
export const supportingText = "mt-2 mb-4 text-muted";

export const switchGroup = "mb-5 inline-flex gap-1 rounded-[10px] bg-rail p-1";
export const switchOption = "rounded-[7px] px-5 py-2.5 font-semibold aria-pressed:bg-green aria-pressed:text-white";

export const rows = "border-t border-rule";
export const row = "flex w-full items-center gap-[15px] border-b border-rule px-[3px] py-3.5 text-left hover:bg-[#e9edde80] compact:gap-2.5 [&>svg]:ml-auto [&>svg]:text-muted";
export const rowCopy = "grid gap-px mobile:flex-[1_1_0%]";
export const rowTitle = "font-[650] leading-[1.35]";
export const dateBadge = "grid min-h-[54px] flex-[0_0_49px] content-center justify-items-center rounded-md border border-[#d9ddcf] bg-[#f0f2e8] text-green";
export const dateBadgeMonth = "text-[9px] font-bold tracking-[.13em] uppercase";
export const dateBadgeDay = "font-community-serif text-[25px] leading-[1.1] font-normal";
export const metaText = "text-[12px] text-muted";
const tagShape = "inline-flex rounded-[5px] px-2 py-1 text-[11px] font-[650]";
const tagColors = " bg-wash text-green";
export const tag = tagShape + tagColors;
export const rowTagLayout = tagShape + " mobile:max-w-[79px] mobile:leading-[1.35]";
export const rowTag = rowTagLayout + tagColors;
