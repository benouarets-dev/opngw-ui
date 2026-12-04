// The props of every exported component of a registry file, read from its TypeScript source at
// build time: name, type, default (from the destructuring) and description (from the JSDoc).
import ts from "typescript"

export interface PropDoc {
  name: string
  type: string
  defaultValue?: string
  description?: string
  required: boolean
}

export interface ComponentDoc {
  name: string
  description?: string
  props: PropDoc[]
}

function jsDoc(node: ts.Node): string | undefined {
  const docs = (node as { jsDoc?: ts.JSDoc[] }).jsDoc
  const comment = docs?.at(-1)?.comment
  if (!comment) return undefined
  const text =
    typeof comment === "string" ? comment : ts.getTextOfJSDocComment(comment)
  return text?.replace(/\s+/g, " ").trim() || undefined
}

function compact(text: string) {
  return text.replace(/\s+/g, " ").replace(/;\s*}/g, " }").trim()
}

/** Members of a type literal, of the type literals of an intersection, or of a local interface. */
function members(
  type: ts.TypeNode | undefined,
  locals: Map<string, ts.NodeArray<ts.TypeElement>>
): ts.TypeElement[] {
  if (!type) return []
  if (ts.isTypeLiteralNode(type)) return [...type.members]
  if (ts.isIntersectionTypeNode(type))
    return type.types.flatMap((t) => members(t, locals))
  if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)) {
    return [...(locals.get(type.typeName.text) ?? [])]
  }
  return []
}

function componentDoc(
  name: string,
  doc: string | undefined,
  fn: ts.SignatureDeclarationBase,
  source: ts.SourceFile,
  locals: Map<string, ts.NodeArray<ts.TypeElement>>
): ComponentDoc | undefined {
  const param = fn.parameters[0]
  if (!param) return { name, description: doc, props: [] }
  const defaults = new Map<string, string>()
  if (ts.isObjectBindingPattern(param.name)) {
    for (const el of param.name.elements) {
      const key = (el.propertyName ?? el.name).getText(source)
      if (el.initializer)
        defaults.set(key, compact(el.initializer.getText(source)))
    }
  }
  const props: PropDoc[] = []
  for (const member of members(param.type, locals)) {
    if (!ts.isPropertySignature(member) || !member.name) continue
    const prop = member.name.getText(source)
    props.push({
      name: prop,
      type: member.type ? compact(member.type.getText(source)) : "unknown",
      defaultValue: defaults.get(prop),
      description: jsDoc(member),
      required: !member.questionToken,
    })
  }
  // Props spread from another component (`...table`) are documented there.
  return { name, description: doc, props }
}

/** Exported components (capitalized functions) of a .tsx source, in file order. */
export function componentDocs(code: string, file = "item.tsx"): ComponentDoc[] {
  const source = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const locals = new Map<string, ts.NodeArray<ts.TypeElement>>()
  for (const statement of source.statements) {
    if (ts.isInterfaceDeclaration(statement))
      locals.set(statement.name.text, statement.members)
    if (
      ts.isTypeAliasDeclaration(statement) &&
      ts.isTypeLiteralNode(statement.type)
    ) {
      locals.set(statement.name.text, statement.type.members)
    }
  }
  const docs: ComponentDoc[] = []
  for (const statement of source.statements) {
    const exported = ts
      .getModifiers(statement as ts.HasModifiers)
      ?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) continue
    if (
      ts.isFunctionDeclaration(statement) &&
      statement.name &&
      /^[A-Z]/.test(statement.name.text)
    ) {
      const doc = componentDoc(
        statement.name.text,
        jsDoc(statement),
        statement,
        source,
        locals
      )
      if (doc) docs.push(doc)
    }
  }
  return docs
}

/** The names a file exports (components, types, helpers), for the import line of the usage. */
export function exportedNames(code: string, file = "item.tsx"): string[] {
  const source = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const names: string[] = []
  for (const statement of source.statements) {
    const exported = ts
      .getModifiers(statement as ts.HasModifiers)
      ?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (exported && ts.isFunctionDeclaration(statement) && statement.name) {
      if (/^[A-Z]/.test(statement.name.text)) names.push(statement.name.text)
    }
  }
  return names
}
