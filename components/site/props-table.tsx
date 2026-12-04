import type { ComponentDoc } from "@/lib/props"

import { Heading } from "./heading"

const code = "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.8rem]"

/** The props of one component, generated from its source. */
export function PropsTable({
  doc,
  heading,
}: {
  doc: ComponentDoc
  heading: boolean
}) {
  return (
    <div className="flex flex-col gap-3">
      {heading && (
        <Heading as="h3" id={`api-${doc.name.toLowerCase()}`}>
          {doc.name}
        </Heading>
      )}
      {doc.description && (
        <p className="text-sm leading-6 text-muted-foreground">
          {doc.description}
        </p>
      )}
      {doc.props.length === 0 ? (
        <p className="text-sm text-muted-foreground">No props.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 dark:bg-muted/20">
              <tr className="border-b">
                <th scope="col" className="h-10 px-3 text-left font-medium">
                  Prop
                </th>
                <th scope="col" className="h-10 px-3 text-left font-medium">
                  Type
                </th>
                <th scope="col" className="h-10 px-3 text-left font-medium">
                  Default
                </th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((prop) => (
                <tr
                  key={prop.name}
                  className="border-b align-top last:border-b-0"
                >
                  <td className="px-3 py-2.5">
                    <code className={code}>
                      {prop.name}
                      {prop.required ? "" : "?"}
                    </code>
                    {prop.description && (
                      <p className="mt-1.5 max-w-64 text-xs leading-5 text-muted-foreground">
                        {prop.description}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <code className={`${code} break-words`}>{prop.type}</code>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {prop.defaultValue ? (
                      <code className={code}>{prop.defaultValue}</code>
                    ) : (
                      <span className="text-muted-foreground">–</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
