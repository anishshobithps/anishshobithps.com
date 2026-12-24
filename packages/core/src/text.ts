export function sanitizeText(input: string): string {
    return input.trim().replace(/\s+/g, " ");
}


export function padIndex(n: number): string {
    return String(n).padStart(2, "0");
}

export function slugifyDraft(input: string): string {
    return input
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-/, "");
}

export function slugify(input: string): string {
    return slugifyDraft(input).replace(/-$/, "");
}

export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidationError";
    }
}

export function validateLength(
    text: string,
    { min, max, label }: { min: number; max: number; label: string },
): void {
    if (text.length < min) {
        throw new ValidationError(`${label} must be at least ${min} characters.`);
    }
    if (text.length > max) {
        throw new ValidationError(`${label} must be ${max} characters or fewer.`);
    }
}

export function slugTitle(slug: string): string {
  const last = slug.split("/").filter(Boolean).pop() ?? slug;
  return last
    .split("-")
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}
