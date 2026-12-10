import { useMemo } from 'react';
import SectionHeading from '../components/SectionHeading';
import SkillGroup from '../components/SkillGroup';
import { useReveal } from '../hooks/useReveal';

export default function Skills({ skills, sectionNumber = '03' }) {
  const { ref, isVisible } = useReveal();

  const groupedCategories = useMemo(() => {
    const map = new Map();
    (skills || []).forEach((item) => {
      if (item.isVisible === false) return;
      const cat = item.category || 'Other';
      if (!map.has(cat)) {
        map.set(cat, {
          category: cat,
          categoryOrder: item.categoryOrder ?? 99,
          skills: [],
        });
      }
      map.get(cat).skills.push(item);
    });

    return Array.from(map.values())
      .sort((a, b) => a.categoryOrder - b.categoryOrder)
      .map((group) => ({
        ...group,
        skills: [...group.skills].sort(
          (a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)
        ),
      }));
  }, [skills]);

  if (groupedCategories.length === 0) return null;

  return (
    <section id="skills" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          number={sectionNumber}
          label="Skills"
          title="Tools I work with."
          subtitle="Core languages, frontend frameworks, relational databases, and engineering concepts applied across projects and practice."
        />

        <div className="space-y-4">
          {groupedCategories.map((group) => (
            <SkillGroup
              key={group.category}
              category={group.category}
              skills={group.skills}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
