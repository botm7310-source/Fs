export function formatIQD(value: number): string {
  return `${Math.round(value).toLocaleString("en-US")} د.ع`;
}

export function friendlyError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "صار خطأ غير متوقع، حاول مرة ثانية.";
}
