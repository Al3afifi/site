import './Educations.css';
import educationsData from './educations.json';

function Educations({ onSelectSkill, matchesSkill }) {
    const getDateDisplay = (edu) => {
        if (edu.startDate && edu.endDate) {
            return `${edu.startDate} - ${edu.endDate}`;
        }
        if (edu.startDate) {
            return `${edu.startDate} - Present`;
        }
        return edu.dates || edu.date || '';
    };

    return (
        <div id="educations_page">
            <div className="educations-container">
                <h2 className="educations-subheader">Education</h2>
                <div className="educations-list">
                    {educationsData.map((education, index) => {
                        const school = education.school || education.institution || education.title;
                        const degree = education.degree || education.role || education.myTitle;
                        const dates = getDateDisplay(education);
                        const tags = education.courses || education.skills;
                        const hasLinks = education.links || education.link;

                        return (
                            <div key={education.id || index} className="education-row">
                                {(dates || education.gpa) && (
                                    <div className="education-aside">
                                        {dates && <span className="education-dates">{dates}</span>}
                                        {education.gpa && (
                                            <span className="education-gpa">GPA: {education.gpa}</span>
                                        )}
                                    </div>
                                )}

                                <div className="education-main">
                                    <div className="education-title-role">
                                        <h3 className="education-title">{school}</h3>
                                        {degree && <span className="education-role">{degree}</span>}
                                    </div>

                                    {education.description && (
                                        <div className="education-description-container">
                                            {Array.isArray(education.description) ? (
                                                <ul className="education-bullets">
                                                    {education.description.map((bullet, i) => (
                                                        <li key={i}>{bullet}</li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="education-summary">{education.description}</p>
                                            )}
                                        </div>
                                    )}

                                    {tags && tags.length > 0 && (
                                        <div className="education-skills">
                                            {tags.map((item, i) => {
                                                const matched = matchesSkill ? matchesSkill(item) : false;
                                                const interactive = Boolean(onSelectSkill);
                                                return (
                                                    <span
                                                        key={i}
                                                        className={`education-skill ${matched ? 'is-skill-match' : ''}`.trim()}
                                                        role={interactive ? 'button' : undefined}
                                                        tabIndex={interactive ? 0 : undefined}
                                                        aria-pressed={interactive ? matched : undefined}
                                                        onClick={interactive ? () => onSelectSkill(item) : undefined}
                                                        onKeyDown={
                                                            interactive
                                                                ? (e) => {
                                                                      if (e.key === 'Enter' || e.key === ' ') {
                                                                          e.preventDefault();
                                                                          onSelectSkill(item);
                                                                      }
                                                                  }
                                                                : undefined
                                                        }
                                                    >
                                                        {item}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {hasLinks && (
                                        <div className="education-buttons">
                                            {education.links?.website && (
                                                <a
                                                    href={education.links.website}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="education-button"
                                                >
                                                    Program Info
                                                </a>
                                            )}
                                            {education.link && !education.links && (
                                                <a
                                                    href={education.link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="education-button"
                                                >
                                                    View Details
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default Educations;
