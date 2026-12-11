
export type Resource = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
};

export function isResourceList(value: unknown): value is Resource[] {
  if (!Array.isArray(value)) {
    return false;
  }

  const ids = new Set<string>();

  return value.every((item) => {
    if (typeof item !== 'object' || item === null) {
      return false;
    }

    if (
      typeof item.id !== 'string' ||
      item.id.trim() === '' ||
      typeof item.code !== 'string' ||
      item.code.trim() === '' ||
      typeof item.name !== 'string' ||
      item.name.trim() === '' ||
      typeof item.isActive !== 'boolean'
    ) {
      return false;
    }

    if (ids.has(item.id)) {
      return false;
    }

    ids.add(item.id);
    return true;
  });
}
