import { getSpecText } from '@/lib/spec';

export const dynamic = 'force-static';

/** The public OpenAPI file, written at build time. The staff console and provider callbacks are left out. */
export function GET() {
  return new Response(getSpecText(), {
    headers: {
      'Content-Type': 'application/yaml; charset=utf-8',
      'Content-Disposition': 'attachment; filename="zamu-openapi.yaml"'
    }
  });
}
