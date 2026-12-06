const backupName = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-[a-f0-9]{8}$/;

export function backupNamesToRemove(names: string[], keep = 7): string[] {
  if (!Number.isInteger(keep) || keep < 1) throw new Error("La retención debe conservar al menos un respaldo.");
  return names.filter((name) => backupName.test(name)).sort().reverse().slice(keep);
}
