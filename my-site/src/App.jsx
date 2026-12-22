import { useState, useEffect, Fragment } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import headshot from './assets/headshot.jpg'
import headshot2 from './assets/headshot2.jpg'
import sunset from './imgs/sunset2.webp'
import Header from './header/Header.jsx'
import About from './about/About.jsx'
import Experiences from './experiences/Experiences.jsx'
import Projects from './projects/Projects.jsx'
import Educations from './educations/Educations.jsx'
import ClassicEvolvedPage from './editions/ClassicEvolvedPage.jsx';
import RidgeHomePage from './editions/RidgeHomePage.jsx';

import './App.css'
import './Contact.css'

// npm run dev
const THEMES = [
      { id: 'dark', label: 'Forest (Dark)' },
      { id: 'light', label: 'Sage (Light)' },
      { id: 'mojave', label: 'Streetlight (Darkest)' },
      { id: 'sand', label: 'Sand (Warm)' },  
      { id: 'espresso', label: 'Charcoal (Darker)' },
      { id: 'slate', label: 'Glacier (Lighter)' },
      { id: 'hotdog', label: 'Hotdog Stand 🌭' },                                                                
      { id: 'bubblegum', label: 'Bubblegum Pop 🫧' },                                                            
    ];


function App() {
  const [count, setCount] = useState(0)
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'slate');
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
      const handleScroll = () => {
          setScrolled(
              document.body.scrollTop > 300 || document.documentElement.scrollTop > 300
          );
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isEvolved = new URLSearchParams(window.location.search).has('nav');
  
      useEffect(() => {
        if (isEvolved) {
          document.documentElement.setAttribute('data-edition', 'classicEvolved');
        } else {
          document.documentElement.removeAttribute('data-edition');
        }
      }, [isEvolved]);
  
      if (isEvolved) {
        return <ClassicEvolvedPage />;
      }

      const isRidge = new URLSearchParams(window.location.search).has('new');
        useEffect(() => {
          if (isRidge) document.documentElement.setAttribute('data-edition', 'ridgeHome');
          else document.documentElement.removeAttribute('data-edition');
        }, [isRidge]);
        if (isRidge) return <RidgeHomePage />;


  return (
    <>
      <Header />
    
      <img src={sunset} className="sunset" alt="background" />
      
      <div className='home'>

        <div className='title-container'>
          <img src={scrolled ? headshot2 : headshot} className="headshot" alt="Me" />
          <div className='title'>
            <h1>Muhammad Alafifi</h1>
            <h1>Software Engineer</h1>
            <div className='home-quick-access'> 
              <a href='https://www.linkedin.com/in/muhammad-alafifi/' target='_blank' className='home-quick-access-buttons'>LinkedIn</a>
              <a href='https://github.com/al3afifi' target='_blank' className='home-quick-access-buttons'>GitHub</a>
              <a href='Muhammad Alafifi resume.pdf' target='_blank' className='home-quick-access-buttons'>Resume</a>
            </div>
            
          </div>
        </div>
      </div>
      <div className="sunset-credit">
        Photo by Me! @ The Mojave Desert
      </div>
      {/* TODO: make transition smoother */}
      {/* TODO: Make background color easier to look at */}
      {/* TODO: Add projects page */}
          {/* TODO: make projects page include skills that are selectable and highlightable (filters) */}

      <About/>
      <Experiences/>
      <Projects theme={theme}/>
      <Educations/>

      <div id="contact_page">
        <hr className="contact-divider" />
        <h2 className="contact-header">Contact</h2>
        <span className="contact-section">
          <p className="contact-item">Email: <a href="mailto:alafifiofficial@gmail.com">alafifiofficial@gmail.com</a></p>
          <p className="contact-item">LinkedIn: <a href='https://www.linkedin.com/in/muhammad-alafifi/' target='_blank'>linkedin.com/in/muhammad-alafifi/</a></p>  
        </span>        
      </div>

      <div className="card bottom-controls">
        {/* <button onClick={() => setCount((count) => count + 1)}>
          ADHD fidget button {count}
        </button> */}
        <div className="theme-dropup">
          {themeOpen && (
            <div className="theme-menu">
              {THEMES.map((t, index) => (
                <Fragment key={t.id}>
                  {index === 3 && <hr className="theme-divider" />}
                  <button
                    className={`theme-option ${theme === t.id ? 'active' : ''}`}
                    onClick={() => {
                      setTheme(t.id);
                      setThemeOpen(false);
                    }}
                  >
                    {t.label}
                  </button>
                </Fragment>
              ))}
            </div>
          )}
          <button
            className="theme-toggle-btn"
            onClick={() => setThemeOpen((prev) => !prev)}
          >
            Theme: {THEMES.find((t) => t.id === theme)?.label} ▲
          </button>
        </div>
      </div>
    </>
  )
}

export default App
