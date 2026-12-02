// Shared Tailwind classes for every document form. They use the app's semantic tokens
// (primary, border, muted…) so all forms follow the global theme instead of per-type colors.
export const SECTION_CARD = "bg-card rounded-xl border border-border shadow-xs overflow-hidden mb-4";
export const SECTION_HEADER = "flex items-center gap-2.5 px-5 py-3 border-b border-border bg-muted/50 text-foreground [&>svg]:text-primary [&>svg]:shrink-0";
export const SECTION_TITLE = "font-semibold text-sm";
export const SECTION_BODY = "p-5 space-y-4";
export const FIELD_LABEL = "block text-xs font-medium text-muted-foreground mb-1.5";
export const FIELD_INPUT = "w-full h-10 px-3 py-2 border border-input rounded-lg text-sm text-foreground bg-card placeholder:text-muted-foreground/70 transition-colors outline-none focus:border-primary focus:ring-3 focus:ring-primary/20 [&:is(textarea)]:h-auto";
export const CHECKBOX = "size-4 rounded border-input accent-primary cursor-pointer";
/** Small "Ajouter" button placed at the right of a section header. */
export const HEADER_ADD_BUTTON = "ml-auto flex items-center gap-1 h-8 px-3 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold rounded-lg transition-colors";
