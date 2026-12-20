import type { Components, Schema } from './types';

const SAMPLE_UUID = 'b7d1a6f2-0c75-4b8e-8f44-2a9a1d0b5c01';

export function refName(ref: string): string {
  return ref.split('/').pop() ?? ref;
}

/** Build a plausible JSON value from a schema. Prefers examples written in the spec; never loops on recursive schemas. */
export function exampleFor(
  schema: Schema | undefined,
  components: Components,
  depth = 0,
  seen: string[] = []
): unknown {
  if (!schema) return null;
  if (schema.$ref) {
    const name = refName(schema.$ref);
    if (seen.includes(name) || depth > 5) return null;
    return exampleFor(components.schemas[name], components, depth + 1, [...seen, name]);
  }
  if (schema.example !== undefined) return schema.example;
  if (Array.isArray(schema.examples) && schema.examples.length) return schema.examples[0];
  if (schema.const !== undefined) return schema.const;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum?.length) return schema.enum[0];

  if (schema.allOf?.length) {
    const parts = schema.allOf.map((s) => exampleFor(s, components, depth + 1, seen));
    return Object.assign({}, ...parts.filter((p) => p && typeof p === 'object' && !Array.isArray(p)));
  }
  const alt = schema.oneOf ?? schema.anyOf;
  if (alt?.length) {
    const first = alt.find((s) => s.type !== 'null' && s.const !== 'any') ?? alt[0];
    return exampleFor(first, components, depth + 1, seen);
  }

  const type = Array.isArray(schema.type) ? (schema.type.find((t) => t !== 'null') ?? 'null') : schema.type;
  switch (type) {
    case 'object': {
      const out: Record<string, unknown> = {};
      const props = schema.properties ?? {};
      for (const [k, v] of Object.entries(props)) {
        if (depth >= 4 && !(schema.required ?? []).includes(k)) continue;
        out[k] = exampleFor(v, components, depth + 1, seen);
      }
      return out;
    }
    case 'array':
      return [exampleFor(schema.items, components, depth + 1, seen)];
    case 'integer':
    case 'number':
      return schema.minimum ?? 0;
    case 'boolean':
      return false;
    case 'null':
      return null;
    case 'string':
    default:
      if (schema.format === 'uuid') return SAMPLE_UUID;
      if (schema.format === 'date-time') return '2026-10-30T07:41:00Z';
      if (schema.format === 'date') return '2026-10-30';
      return 'string';
  }
}

export type SchemaNode = {
  name?: string;
  type: string;
  required?: boolean;
  description?: string;
  enumValues?: string[];
  constraints: string[];
  ref?: string;
  children?: SchemaNode[];
  variants?: SchemaNode[];
};

function typeLabel(schema: Schema): string {
  if (schema.const !== undefined) return JSON.stringify(schema.const);
  const type = Array.isArray(schema.type) ? schema.type.join(' | ') : schema.type;
  if (schema.format && type) return `${type} (${schema.format})`;
  return type ?? 'any';
}

function constraintsOf(schema: Schema): string[] {
  const out: string[] = [];
  if (schema.minimum !== undefined) out.push(`min ${schema.minimum}`);
  if (schema.maximum !== undefined) out.push(`max ${schema.maximum}`);
  if (schema.multipleOf !== undefined) out.push(`multiple of ${schema.multipleOf}`);
  if (schema.minLength !== undefined) out.push(`min length ${schema.minLength}`);
  if (schema.maxLength !== undefined) out.push(`max length ${schema.maxLength}`);
  if (schema.minItems !== undefined) out.push(`min items ${schema.minItems}`);
  if (schema.maxItems !== undefined) out.push(`max items ${schema.maxItems}`);
  if (schema.pattern) out.push(`pattern ${schema.pattern}`);
  if (schema.default !== undefined) out.push(`default ${JSON.stringify(schema.default)}`);
  return out;
}

/** Turn a schema into a tree a table can render. References are expanded once per path and then shown by name, so recursion is safe. */
export function describeSchema(
  schema: Schema | undefined,
  components: Components,
  opts: { name?: string; required?: boolean; maxDepth?: number } = {},
  depth = 0,
  seen: string[] = []
): SchemaNode {
  const maxDepth = opts.maxDepth ?? 4;
  const base = { name: opts.name, required: opts.required };
  if (!schema) return { ...base, type: 'any', constraints: [] };

  let ref: string | undefined;
  let s = schema;
  if (schema.$ref) {
    ref = refName(schema.$ref);
    const target = components.schemas[ref];
    if (!target) return { ...base, type: ref, ref, constraints: [] };
    if (seen.includes(ref) || depth >= maxDepth)
      return { ...base, type: ref, ref, description: schema.description ?? target.description, constraints: [] };
    s = { ...target, description: schema.description ?? target.description };
    seen = [...seen, ref];
  }

  const node: SchemaNode = {
    ...base,
    type: typeLabel(s),
    description: s.description,
    constraints: constraintsOf(s),
    ref
  };
  if (s.enum) node.enumValues = s.enum.map((e) => String(e));

  const alt = s.oneOf ?? s.anyOf;
  if (alt) {
    node.type = 'one of';
    node.variants = alt.map((v) => describeSchema(v, components, {}, depth + 1, seen));
    return node;
  }
  if (s.allOf) {
    const merged: Schema = { type: 'object', properties: {}, required: [] };
    for (const part of s.allOf) {
      const r = part.$ref ? components.schemas[refName(part.$ref)] : part;
      Object.assign(merged.properties as object, r?.properties ?? {});
      merged.required = [...(merged.required ?? []), ...(r?.required ?? [])];
    }
    s = merged;
  }
  if (s.properties && depth < maxDepth) {
    node.type = ref ? `object ${ref}` : 'object';
    node.children = Object.entries(s.properties).map(([k, v]) =>
      describeSchema(v, components, { name: k, required: (s.required ?? []).includes(k) }, depth + 1, seen)
    );
  } else if (s.type === 'array' && s.items) {
    const item = describeSchema(s.items, components, {}, depth + 1, seen);
    node.type = `array of ${item.ref ?? item.type}`;
    if (item.children || item.variants) node.children = [{ ...item, name: '[ ]' }];
  } else if (s.type === 'object' && typeof s.additionalProperties === 'object') {
    const item = describeSchema(s.additionalProperties, components, {}, depth + 1, seen);
    node.type = `map of ${item.ref ?? item.type}`;
  }
  return node;
}
