import ProjectCard from '../components/ProjectCard';
import SectionHeading from '../components/SectionHeading';
import { useReveal } from '../hooks/useReveal';

export default function Projects({ projects, onOpenDetails, sectionNumber = '04' }) {
  const { ref, isVisible } = useReveal();
  const visibleProjects = (projects || []).filter((p) => p.isPublished !== false);

  if (visibleProjects.length === 0) return null;

  return (
    <section id="projects" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          number={sectionNumber}
          label="Projects"
          title="Things I've built."
          subtitle="Practical web applications developed with React.js, Firebase, REST APIs, and modern styling."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.id || project.slug}
              project={project}
              index={index}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
