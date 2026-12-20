// Plain data shapes for the parsed OpenAPI spec. Everything here is JSON-serialisable so it can cross into client components.

export type Schema = {
  $ref?: string;
  type?: string | string[];
  format?: string;
  description?: string;
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  example?: unknown;
  examples?: unknown[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  oneOf?: Schema[];
  anyOf?: Schema[];
  allOf?: Schema[];
  additionalProperties?: boolean | Schema;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  pattern?: string;
  multipleOf?: number;
  [key: string]: unknown;
};

export type Components = {
  schemas: Record<string, Schema>;
  parameters: Record<string, RawParameter>;
  responses: Record<string, RawResponse>;
  securitySchemes: Record<string, { type: string; scheme?: string; description?: string }>;
};

export type RawParameter = {
  $ref?: string;
  name?: string;
  in?: string;
  required?: boolean;
  description?: string;
  schema?: Schema;
  example?: unknown;
};

export type RawResponse = {
  $ref?: string;
  description?: string;
  headers?: Record<string, { description?: string; schema?: Schema }>;
  content?: Record<string, { schema?: Schema; examples?: Record<string, { summary?: string; value?: unknown }> }>;
};

export type Realm = 'public' | 'shop' | 'auth' | 'callbacks' | 'system' | 'admin';

export const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
export type Method = (typeof HTTP_METHODS)[number];

export type Param = {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required: boolean;
  description: string;
  schema: Schema;
  example?: unknown;
};

export type Example = { name: string; summary?: string; value: unknown };

export type Body = { required: boolean; contentType: string; schema: Schema; examples: Example[] };

export type ResponseDoc = {
  status: string;
  description: string;
  contentType?: string;
  schema?: Schema;
  examples: Example[];
  headers: { name: string; description: string }[];
};

export type Operation = {
  id: string;
  method: Method;
  path: string;
  summary: string;
  description: string;
  tag: string;
  tagSlug: string;
  realm: Realm;
  internal: boolean;
  parameters: Param[];
  body?: Body;
  responses: ResponseDoc[];
  security: string[];
  permission: string;
  audit: string;
  tables: string[];
  idempotent: boolean;
  status: string;
};

export type TagGroup = {
  name: string;
  slug: string;
  description: string;
  realm: Realm;
  internal: boolean;
  operations: Operation[];
};

export type RealmGroup = {
  realm: Realm;
  label: string;
  blurb: string;
  internal: boolean;
  tags: TagGroup[];
  count: number;
};

export type Spec = {
  title: string;
  version: string;
  summary: string;
  openapi: string;
  servers: { url: string; description: string }[];
  components: Components;
  operations: Operation[];
  tags: TagGroup[];
  realms: RealmGroup[];
  stats: {
    operations: number;
    byRealm: Record<string, number>;
    byStatus: Record<string, number>;
    tags: number;
    schemas: number;
  };
};
