import { REPOSITORY_URL } from "@/shared/constants";
import { ButtonLink } from "@/shared/ui/button-link";
import { GithubIcon } from "@/shared/ui/icons/github-icon";
import { Logo } from "@/shared/ui/logo";

import { HeroTitle } from "./components/hero-title";
import { HomeScene } from "./components/home-scene";
import { RecentCities } from "./components/recent-cities";
import { RepoForm } from "./components/repo-form";

export default function HomePage() {
  return (
    <div className="bg-sky relative isolate flex min-h-dvh flex-col overflow-hidden">
      <HomeScene />
      <header className="relative flex justify-center pt-10 md:pt-12.5">
        <Logo className="motion-safe:animate-rise" />
      </header>
      <main className="relative flex flex-1 flex-col items-center justify-center px-5 pt-10 pb-24 md:pb-14.5">
        <HeroTitle />
        <RepoForm />
        <RecentCities />
      </main>
      <footer className="relative flex justify-center pb-10 md:pb-12.5">
        <ButtonLink
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          icon={
            <GithubIcon className="ease-snappy size-5 transition-transform duration-200 motion-safe:group-hover:-rotate-8" />
          }
          className="motion-safe:animate-rise stagger-3"
        >
          Star on GitHub
        </ButtonLink>
      </footer>
    </div>
  );
}
