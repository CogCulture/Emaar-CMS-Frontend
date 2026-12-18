import { notFound } from "next/navigation";
import ScrollStage from "@/components/ScrollStage";
import Hero from "@/components/home/Hero";
import HeroSearch from "@/components/home/HeroSearch";
import LaunchStack from "@/components/home/LaunchStack";
import DevelopmentsRail from "@/components/home/DevelopmentsRail";
import { getPage } from "@/services/pageService";
import { getProjects } from "@/services/projectService";
import { getLaunches } from "@/services/launchService";
import { mergeCatalog } from "@/data/projects";
import CommunitiesCollage from "@/components/home/CommunitiesCollage";
import ShowcaseMosaic from "@/components/home/ShowcaseMosaic";
import LegacyStats from "@/components/home/LegacyStats";
import PressRail from "@/components/home/PressRail";
import ConverseCta from "@/components/home/ConverseCta";
import HomeLoader from "@/components/intro/HomeLoader";
import FeaturedAwards from "@/components/home/FeaturedAwards";

// generateMetadata jaisa tha waisa


export const metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [page, projects, launches] = await Promise.all([
    getPage("home"),
    getProjects().catch(() => []),
    getLaunches().catch(() => []),
  ]);
  if (!page) notFound();
  const catalog = mergeCatalog(launches, projects);

  return (
   <>
         <HomeLoader data={page.loader} />
    <ScrollStage>
      <Hero data={page.hero}>
        <HeroSearch data={page.search} catalog={catalog} />
      </Hero>
      <LaunchStack data={page.launches} />
      <DevelopmentsRail data={page.developments} />
      <DevelopmentsRail data={page.underDevelopment} />
      <LaunchStack data={page.communitiesIntro} />
      <CommunitiesCollage data={page.communities} />
      <LaunchStack data={page.propertiesIntro} />
      <CommunitiesCollage data={page.business} />
      <LegacyStats data={page.legacy} />
      <PressRail data={page.press} />
      <FeaturedAwards data={page.featuredAwards} />
      <ConverseCta data={page.converse} />
    </ScrollStage>
   </>
  );
}