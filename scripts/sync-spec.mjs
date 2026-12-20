// Copy the API's OpenAPI file into spec/ so builds do not depend on a sibling checkout.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const source = process.env.OPENAPI_SOURCE || path.resolve(process.cwd(), '../zamu-backend/openapi.yaml');
if (!existsSync(source)) {
  console.error(`Spec not found at ${source}. Set OPENAPI_SOURCE to the path of the API's openapi.yaml.`);
  process.exit(1);
}
mkdirSync('spec', { recursive: true });
copyFileSync(source, path.join('spec', 'openapi.yaml'));
console.log(`Copied ${source} to spec/openapi.yaml`);
