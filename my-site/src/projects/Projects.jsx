import './Projects.css';
import projectsData from './projects.json';
import ParticlesBackground from '../components/ParticlesBackground';

function Projects({ theme, showParticles = true, onSelectSkill, matchesSkill, onOpenProject }) {
    return (
        <div id="projects_page">
            {showParticles && <ParticlesBackground id="particles-js" theme={theme} />}


            <div className="projects-container">
                <h2 className="projects-subheader">Projects</h2>
                <div className="projects-list">
                    {projectsData.map((project, index) => {
                        const role = project.myTitle || project.role;
                        const hasLinks = project.links || project.link;
                        const hasMatch =
                            matchesSkill && Array.isArray(project.skills)
                                ? project.skills.some((s) => matchesSkill(s))
                                : false;

                        return (
                            <div
                                key={project.id || index}
                                className={`project-box ${hasMatch ? 'has-skill-match' : ''}`.trim()}
                            >
                                <div className="project-header">
                                    <h3 className="project-title">{project.title}</h3>
                                    {role && <span className="project-role">{role}</span>}
                                </div>

                                <div className="project-description-container">
                                    {Array.isArray(project.description) ? (
                                        <ul className="project-bullets">
                                            {project.description.map((bullet, i) => (
                                                <li key={i}>{bullet}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="project-summary">{project.description}</p>
                                    )}
                                </div>

                                {project.skills && project.skills.length > 0 && (
                                    <div className="project-skills">
                                        {project.skills.map((skill, i) => {
                                            const matched = matchesSkill ? matchesSkill(skill) : false;
                                            const interactive = Boolean(onSelectSkill);
                                            return (
                                                <span
                                                    key={i}
                                                    className={`project-skill ${matched ? 'is-skill-match' : ''}`.trim()}
                                                    role={interactive ? 'button' : undefined}
                                                    tabIndex={interactive ? 0 : undefined}
                                                    aria-pressed={interactive ? matched : undefined}
                                                    onClick={interactive ? () => onSelectSkill(skill) : undefined}
                                                    onKeyDown={
                                                        interactive
                                                            ? (e) => {
                                                                  if (e.key === 'Enter' || e.key === ' ') {
                                                                      e.preventDefault();
                                                                      onSelectSkill(skill);
                                                                  }
                                                              }
                                                            : undefined
                                                    }
                                                >
                                                    {skill}
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}

                                {(hasLinks || project.slug === 'heat-2d') && (
                                    <div className="project-buttons">
                                        {project.links?.github && (
                                            <a
                                                href={project.links.github}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="project-button"
                                            >
                                                GitHub
                                            </a>
                                        )}
                                        {project.links?.live && (
                                            <a
                                                href={project.links.live}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="project-button"
                                            >
                                                Live Demo
                                            </a>
                                        )}
                                        {project.link && !project.links && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="project-button"
                                            >
                                                View Project
                                            </a>
                                        )}
                                        {project.slug === 'heat-2d' && onOpenProject && (
                                            <button
                                                type="button"
                                                className="project-button"
                                                onClick={() => onOpenProject('heat-2d')}
                                            >
                                                Case Study &amp; Live Demo
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default Projects;
