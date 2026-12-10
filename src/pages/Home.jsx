import { useEffect, useMemo, useState } from 'react';
import CommandMenu from '../components/CommandMenu';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import ProjectModal from '../components/ProjectModal';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollSpy } from '../hooks/useScrollSpy';
import About from '../sections/About';
import Contact from '../sections/Contact';
import Education from '../sections/Education';
import Experience from '../sections/Experience';
import Hero from '../sections/Hero';
import Highlights from '../sections/Highlights';
import Projects from '../sections/Projects';
import Skills from '../sections/Skills';

export default function Home() {
  const { data } = usePortfolio();
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const {
    profile,
    siteSettings,
    skills,
    projects,
    education,
    certifications,
    achievements,
    codingProfiles,
    experience,
  } = data;

  const vis = siteSettings?.sectionVisibility || {};
  const visibleSkills = useMemo(
    () => (skills || []).filter((s) => s.isVisible !== false),
    [skills]
  );
  const visibleProjects = useMemo(
    () => (projects || []).filter((p) => p.isPublished !== false),
    [projects]
  );
  const visibleEducation = useMemo(
    () => (education || []).filter((e) => e.isVisible !== false),
    [education]
  );
  const visibleExperience = useMemo(
    () => (experience || []).filter((e) => e.isVisible !== false),
    [experience]
  );
  const hasHighlights = useMemo(() => {
    const c = (certifications || []).some((x) => x.isVisible !== false);
    const a = (achievements || []).some((x) => x.isVisible !== false);
    const p = (codingProfiles || []).some((x) => x.isVisible !== false);
    return c || a || p;
  }, [certifications, achievements, codingProfiles]);

  // Dynamically compute visible sections and sequential numbers
  const activeSections = useMemo(() => {
    const list = [{ id: 'home', label: 'Home' }];
    if (vis.about !== false) list.push({ id: 'about', label: 'About' });
    if (vis.skills !== false && visibleSkills.length > 0) {
      list.push({ id: 'skills', label: 'Skills' });
    }
    if (vis.projects !== false && visibleProjects.length > 0) {
      list.push({ id: 'projects', label: 'Projects' });
    }
    if (vis.education !== false && visibleEducation.length > 0) {
      list.push({ id: 'education', label: 'Education' });
    }
    if (vis.experience !== false && visibleExperience.length > 0) {
      list.push({ id: 'experience', label: 'Experience' });
    }
    if (vis.highlights !== false && hasHighlights) {
      list.push({ id: 'highlights', label: 'Highlights' });
    }
    if (vis.contact !== false) list.push({ id: 'contact', label: 'Contact' });
    return list;
  }, [
    vis,
    visibleSkills.length,
    visibleProjects.length,
    visibleEducation.length,
    visibleExperience.length,
    hasHighlights,
  ]);

  const sectionNumberMap = useMemo(() => {
    const map = {};
    activeSections.forEach((sec, idx) => {
      map[sec.id] = String(idx + 1).padStart(2, '0');
    });
    return map;
  }, [activeSections]);

  const activeSection = useScrollSpy(activeSections.map((s) => s.id));

  // Global keyboard shortcut Cmd+K / Ctrl+K for command menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="portfolio-shell">
      <Navbar
        navItems={activeSections}
        activeSection={activeSection}
        resumeUrl={profile?.resumeUrl}
        resumeFileName={profile?.resumeFileName}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main>
        <Hero profile={profile} />

        {vis.about !== false && (
          <About profile={profile} sectionNumber={sectionNumberMap.about} />
        )}

        {vis.skills !== false && visibleSkills.length > 0 && (
          <Skills skills={visibleSkills} sectionNumber={sectionNumberMap.skills} />
        )}

        {vis.projects !== false && visibleProjects.length > 0 && (
          <Projects
            projects={visibleProjects}
            onOpenDetails={(proj) => setSelectedProject(proj)}
            sectionNumber={sectionNumberMap.projects}
          />
        )}

        {vis.education !== false && visibleEducation.length > 0 && (
          <Education
            education={visibleEducation}
            sectionNumber={sectionNumberMap.education}
          />
        )}

        {vis.experience !== false && visibleExperience.length > 0 && (
          <Experience
            experience={visibleExperience}
            sectionNumber={sectionNumberMap.experience}
          />
        )}

        {vis.highlights !== false && hasHighlights && (
          <Highlights
            certifications={certifications}
            achievements={achievements}
            codingProfiles={codingProfiles}
            sectionNumber={sectionNumberMap.highlights}
          />
        )}

        {vis.contact !== false && (
          <Contact profile={profile} sectionNumber={sectionNumberMap.contact} />
        )}
      </main>

      <Footer profile={profile} />

      <CommandMenu
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        navItems={activeSections}
        projects={visibleProjects}
        profile={profile}
        onSelectProject={(proj) => setSelectedProject(proj)}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
