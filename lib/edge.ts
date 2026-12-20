// Is there nothing left to scroll? The end message asks. A page that scrolls in its own way answers for itself.
export const edge: { low: (() => boolean) | null } = { low: null };

export const atBottom = (el: Element) => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
