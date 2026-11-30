import { ApiError } from "./api";

const MESSAGES: Record<string, string> = {
  UNAUTHORIZED: "Nejste přihlášeni. Zvolte roli v záhlaví.",
  FORBIDDEN: "K této akci nemáte oprávnění.",
  INVALID_INPUT: "Zadané údaje nejsou platné.",
  RESOURCE_NOT_FOUND: "Lékař nebo služba nebyla nalezena.",
  RESERVATION_NOT_FOUND: "Rezervace nebyla nalezena.",
  SERVICE_DOCTOR_MISMATCH: "Zvolená služba nepatří vybranému lékaři.",
  START_MUST_BE_FUTURE: "Termín musí být v budoucnosti.",
  OUTSIDE_WORKING_WINDOW: "Termín je mimo pracovní dobu lékaře.",
  RESERVATION_CONFLICT: "Tento termín už je obsazený. Vyberte prosím jiný.",
  INVALID_STATE: "Tuto akci už nelze provést, rezervace je v jiném stavu.",
  CANCELLATION_TOO_LATE: "Potvrzenou rezervaci lze zrušit nejpozději 24 hodin předem.",
  APPROVAL_EXPIRED: "Platnost žádosti o schválení vypršela.",
  INTERNAL_ERROR: "Něco se pokazilo. Zkuste to prosím znovu.",
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return MESSAGES[error.code] ?? MESSAGES.INTERNAL_ERROR!;
  return "Server není dostupný. Zkuste to prosím znovu.";
}
