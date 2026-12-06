import { randomUUID } from "node:crypto";

export function createReference(): string {
  return `VB-${randomUUID().replaceAll("-", "").toUpperCase()}`;
}

export const referencePattern = /^VB-[A-F0-9]{32}$/;
