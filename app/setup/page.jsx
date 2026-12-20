import "../what-i-use/gear.css";
import { getProfile } from "@/lib/storage";
import GearGuide from "@/components/GearGuide";
import SiteShell, { PageHeader } from "@/components/site/SiteShell";

export const revalidate = 60;

export const metadata = {
  title: "My setup · mattothemoon",
  description: "My PC, peripherals and desk gear.",
  openGraph: { title: "My setup · mattothemoon", description: "My PC, peripherals and desk gear.", url: "/setup" },
};

export default async function SetupPage() {
  const { gear = [] } = await getProfile({ fresh: true });
  return (
    <SiteShell current="tools">
      <PageHeader title="My setup" back={{ href: "/what-i-use", label: "Tools" }}>
        <p className="page-head__lede">My PC, peripherals and desk gear.</p>
      </PageHeader>
      <div className="sec sec--tight">
        <GearGuide gear={gear} />
      </div>
    </SiteShell>
  );
}
