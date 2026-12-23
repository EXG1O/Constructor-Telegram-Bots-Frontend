export interface FormatMBOptions {
  fractionDigits: number;
}

function formatMB(bytes: number, options?: FormatMBOptions): string {
  return `${(bytes / 1024 ** 2).toFixed(options?.fractionDigits ?? 2)} MB`;
}

export default formatMB;
