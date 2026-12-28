export type Resource = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
};

export function isResource(value: unknown): value is Resource {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const resource = value as Record<string, unknown>;

  return (
    typeof resource.id === 'string' &&
    typeof resource.code === 'string' &&
    typeof resource.name === 'string' &&
    typeof resource.isActive === 'boolean'
  );
}

export function isResourceList(value: unknown): value is Resource[] {
  return Array.isArray(value) && value.every(isResource);
}