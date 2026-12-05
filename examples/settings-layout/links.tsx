import {
  SettingsLayout,
  SettingsSection,
} from "@/components/opngw/settings-layout"

/** URL-driven: each entry is a link (`href` + `linkAs`), no client state. */
export default function SettingsLayoutLinks() {
  return (
    <SettingsLayout
      className="w-full"
      active="git"
      navWidth="11rem"
      items={[
        { id: "general", label: "General", href: "#general" },
        { id: "git", label: "Git", href: "#git" },
        { id: "builds", label: "Builds", href: "#builds" },
        { id: "functions", label: "Functions", href: "#functions" },
      ]}
    >
      <SettingsSection
        title="Git"
        description="Connected to github.com/acme/api."
      >
        <p className="text-sm text-muted-foreground">Production branch: main</p>
      </SettingsSection>
    </SettingsLayout>
  )
}
