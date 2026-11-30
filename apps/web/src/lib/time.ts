export const TIME_ZONE = "Europe/Prague";
const dateTime = new Intl.DateTimeFormat("cs-CZ", { timeZone: TIME_ZONE, dateStyle: "full", timeStyle: "short" });
const time = new Intl.DateTimeFormat("cs-CZ", { timeZone: TIME_ZONE, timeStyle: "short" });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatTime = (iso: string) => time.format(new Date(iso));
export const formatRange = (startsAt: string, endsAt: string) => `${formatDateTime(startsAt)} – ${formatTime(endsAt)}`;
