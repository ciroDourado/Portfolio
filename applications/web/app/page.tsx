import type { Metadata } from 'next';
import BeyondCodeSection from '@/components/home/BeyondCodeSection';
import ContactSection from '@/components/home/ContactSection';
import EducationSection from '@/components/home/EducationSection';
import ExperienceSection from '@/components/home/ExperienceSection';
import Hero from '@/components/home/Hero';
import ProjectsSection from '@/components/home/ProjectsSection';
import SkillMarquee from '@/components/home/SkillMarquee';
import SkillsSection from '@/components/home/SkillsSection';
import {
  getCourses,
  getEducation,
  getExperiences,
  getLanguages,
  getProfile,
  getProfileIssue,
  getProjects,
  getSectionVisibility,
  getSkillCategories,
  getSoftSkills,
} from '@/lib/data';
import { stripHtml } from '@/lib/format';
import { getContactEmail, getHandle, getSocialLinks, numberSections, site } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const title = `Portfolio | ${site.name}`;
  const bio = stripHtml(profile?.bio);
  const description = profile ? [profile.headline, bio].filter(Boolean).join(' — ').slice(0, 300) : site.description;

  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      type: 'profile',
      images: profile?.avatar_url ? [{ url: profile.avatar_url, alt: profile.name }] : undefined,
    },
  };
}

export default async function Home() {
  const [profile, profileIssue, projects, experiences, categories, softSkills, education, languages, courses, visibility] =
    await Promise.all([
      getProfile(),
      getProfileIssue(),
      getProjects(),
      getExperiences(),
      getSkillCategories(),
      getSoftSkills(),
      getEducation(),
      getLanguages(),
      getCourses(),
      getSectionVisibility(),
    ]);

  const handle = getHandle(profile);
  const socialLinks = getSocialLinks(profile);
  const numbers = numberSections(visibility);

  return (
      <main id="main">
        <Hero
          handle={handle}
          profile={profile}
          profileIssue={profileIssue}
          projects={projects}
          categories={categories}
          socialLinks={socialLinks}
        />
        <SkillMarquee categories={categories} />
        <ProjectsSection index={numbers.projects} projects={projects} />
        <SkillsSection index={numbers.stack} categories={categories} />
        <ExperienceSection index={numbers.journey} experiences={experiences} />
        <EducationSection index={numbers.education} education={education} languages={languages} courses={courses} />
        <BeyondCodeSection index={numbers.beyond} skills={softSkills} />
        <ContactSection index={numbers.contact} email={getContactEmail(profile)} socialLinks={socialLinks} />
      </main>
  );
}
