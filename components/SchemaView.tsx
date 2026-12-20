import { describeSchema, type SchemaNode } from '@/lib/openapi/example';
import type { Components, Schema } from '@/lib/openapi/types';

function Node({ node }: { node: SchemaNode }) {
  const kids = node.children ?? node.variants;
  return (
    <li>
      {node.name ? <code>{node.name}</code> : null} <span className="ty">{node.type}</span>
      {node.required ? <span className="rq"> required</span> : null}
      {node.description ? <span className="ds">{node.description}</span> : null}
      {node.enumValues ? <span className="cn">One of: {node.enumValues.join(', ')}</span> : null}
      {node.constraints.length ? <span className="cn"> {node.constraints.join(', ')}</span> : null}
      {kids?.length ? (
        <ul>
          {kids.map((k, i) => (
            <Node key={`${k.name ?? 'v'}-${i}`} node={k} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function SchemaView({ schema, components }: { schema: Schema | undefined; components: Components }) {
  const root = describeSchema(schema, components);
  const rootList = root.children ?? root.variants;
  return (
    <ul className="schema">
      {rootList && !root.enumValues ? (
        <>
          <li>
            <span className="ty">{root.ref ? `${root.ref} (${root.type})` : root.type}</span>
            {root.description ? <span className="ds">{root.description}</span> : null}
          </li>
          <li style={{ paddingTop: 0 }}>
            <ul style={{ marginLeft: 0 }}>
              {rootList.map((k, i) => (
                <Node key={`${k.name ?? 'v'}-${i}`} node={k} />
              ))}
            </ul>
          </li>
        </>
      ) : (
        <Node node={root} />
      )}
    </ul>
  );
}
