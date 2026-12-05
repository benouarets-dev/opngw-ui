import { Callout } from "@/components/opngw/callout"
import { DocsHeading, Prose, ProseTable } from "@/components/opngw/prose"

/** Headings, paragraphs, links, lists, inline code, a quote, a table and a callout. */
export default function ProseDemo() {
  return (
    <Prose className="w-full max-w-2xl">
      <p>
        An application runs one or more <strong>components</strong>: a web
        service, a worker or a scheduled job. Read the <a href="#">concepts</a>{" "}
        first if the terms are new.
      </p>
      <DocsHeading>Environment variables</DocsHeading>
      <p>
        Set variables per environment with <code>opngw env set</code>. They are
        available after the next deployment.
      </p>
      <ul>
        <li>Plain values are shown in the console.</li>
        <li>
          Secrets are sealed and only readable by the application.
          <ul>
            <li>Rotate them without a rebuild.</li>
          </ul>
        </li>
      </ul>
      <DocsHeading as="h3">Precedence</DocsHeading>
      <ol>
        <li>Variables of the environment</li>
        <li>Variables of the application</li>
        <li>Defaults in the manifest</li>
      </ol>
      <ProseTable>
        <thead>
          <tr>
            <th>Name</th>
            <th>Default</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>PORT</code>
            </td>
            <td>
              <code>3000</code>
            </td>
            <td>The port the service listens on.</td>
          </tr>
          <tr>
            <td>
              <code>LOG_LEVEL</code>
            </td>
            <td>
              <code>info</code>
            </td>
            <td>One of debug, info, warn and error.</td>
          </tr>
        </tbody>
      </ProseTable>
      <blockquote>Variables are case-sensitive.</blockquote>
      <Callout type="tip">
        Use <code>opngw env pull</code> to write them into a local{" "}
        <code>.env</code> file.
      </Callout>
    </Prose>
  )
}
