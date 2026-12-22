import headshot from '../assets/headshot.jpg';
import headshot2 from '../assets/headshot2.jpg';
import sunset from '../imgs/sunset.webp';
import sunset2 from '../imgs/sunset2.webp';
import yosemite from '../imgs/yosemite.webp';
import chaniaFlowers from '../imgs/chania flowers.jpeg';
import petraFlowers from '../imgs/petra flowers.jpeg';
import experiencesData from '../experiences/experiences.json';
import projectsData from '../projects/projects.json';
import educationsData from '../educations/educations.json';
import skillsData from '../about/skills.json';
import rainierFlowers from '../imgs/rainier_flowers.jpg';
import mtRainier from '../imgs/mt rainier.jpg';

export const PROFILE = {
  name: 'Muhammad Alafifi',
  shortName: 'M. Alafifi',
  role: 'Software Engineer',
  subRole: 'M.S. Engineering AI • Distributed Systems & Cloud',
  location: 'New York',
  email: 'alafifiofficial@gmail.com',
  linkedin: 'https://www.linkedin.com/in/muhammad-alafifi/',
  github: 'https://github.com/al3afifi',
  resume: `${import.meta.env.BASE_URL}Muhammad Alafifi resume.pdf`,
  bio: [
    "Hi! I'm Muhammad Alafifi, an aspiring software engineer with a passion for learning new technologies and seeing my creations come to fruition for the public. I am a master's student currently studying towards my Engineering Artificial Intelligence degree at Stony Brook University, after graduating from Rensselaer Polytechnic Institute with a B.S. in Computer Science in 2025.",
    "I'm currently most interested in — and researching — distributed systems and cloud computing. I have hands-on experience building scalable fault-tolerant systems, working with virtualization technologies like Docker, building cloud-based solutions, and creating and testing machine learning models alongside modern React web interfaces.",
    "I started programming at a young age with HTML, CSS, and Java to build simple games, driven by seeing creations bring friends and family together. Outside of computing, I enjoy playing soccer, mountain hiking & biking, and working out.",
  ],
  highlights: [
    { metric: '864×', label: 'CUDA + MPI speedup across 12 GPUs on AiMOS' },
    { metric: '440+', label: 'Students mentored in CSCI 4430 & ESE 224' },
    { metric: '95%+', label: 'Positive beta feedback on 1Kind.AI at City Health Tech' },
    { metric: '3.7', label: 'M.S. Engineering AI GPA at Stony Brook University' },
  ],
};

export const PHOTOS = {
  headshot,
  headshot2,
  sunset,
  sunset2,
  yosemite,
  chaniaFlowers,
  petraFlowers,
};

export const NATURE_GALLERY = [
  { id: 'sunset2', src: sunset2, title: 'Mojave Desert Sunset', location: 'Mojave Desert' },
  { id: 'yosemite', src: yosemite, title: 'Yosemite Valley', location: 'Yosemite National Park' },
  { id: 'chania', src: chaniaFlowers, title: 'Wildflowers in Chania', location: 'Chania, Crete' },
  { id: 'petra', src: petraFlowers, title: 'Desert Flora at Petra', location: 'Petra, Jordan' },
  { id: 'cascade', src: rainierFlowers, title: 'Flora at Cascade Mountains', location: 'Mt. Rainier' },
  { id: 'rainier', src: mtRainier, title: 'Mt. Rainier', location: 'Mt. Rainier' },
];

export const SKILLS_GROUPS = [
  { key: 'languages', label: 'Programming Languages', items: skillsData.Prog || [] },
  { key: 'tools', label: 'Cloud & Tooling', items: skillsData['Soft:'] || [] },
  { key: 'libraries', label: 'Frameworks & Libraries', items: skillsData.Libraries || [] },
  { key: 'paradigms', label: 'Concepts & Paradigms', items: skillsData.Paradigms || [] },
  { key: 'spoken', label: 'Spoken Languages', items: skillsData.Lang || [] },
];

export const EXPERIENCES = experiencesData;
export const PROJECTS = projectsData;
export const EDUCATIONS = educationsData;

export const EDITIONS = [
  { id: 'broadsheet', num: '01', name: 'Broadsheet', subtitle: 'Editorial Print' },
  { id: 'blueprint', num: '02', name: 'Blueprint', subtitle: 'Systems Console' },
  { id: 'book', num: '03', name: 'Field Book', subtitle: 'Separate Pages' },
  { id: 'studio', num: '04', name: 'Split Studio', subtitle: 'Sticky Bio + Previews' },
  { id: 'deck', num: '05', name: 'Exhibition', subtitle: 'Animated Slides' },
  { id: 'workspace', num: '06', name: 'Workstation', subtitle: 'Retro Desktop OS' },
  { id: 'lens', num: '07', name: 'Depth Fly', subtitle: '3D Z-Axis Journey' },
  { id: 'classicSplit', num: '08', name: 'Mojave Split', subtitle: 'Classic + Quick Access' },
  { id: 'spatialPress', num: '09', name: '3D Broadsheet', subtitle: 'Newsprint + Z-Depth' },
  { id: 'depthOS', num: '10', name: 'Depth OS', subtitle: '3D Stack + Workstation' },
  { id: 'thermalLab', num: '11', name: 'Thermal Lab', subtitle: 'Live 2D Heat Sim' },
  { id: 'draftMap', num: '12', name: 'Drafting Map', subtitle: '2D Pan & Zoom Board' },
  { id: 'classicEvolved', num: '13', name: 'Classic Evolved', subtitle: 'Classic + Mojave Hero' },
  { id: 'horizonSplit', num: '14', name: 'Horizon Split', subtitle: 'Morphing Hero + Mojave Rail' },
  { id: 'fieldLedger', num: '15', name: 'Field Ledger', subtitle: 'Wide Flow + Command Strip' },
  { id: 'depthAtlas', num: '16', name: 'Depth Atlas', subtitle: '3D Flight + Mojave Dock' },
  { id: 'mojaveSharp', num: '17', name: 'Mojave Sharp', subtitle: '0px Split + Bg Swapper' },
  { id: 'ridgeOverlay', num: '18', name: 'Ridge Overlay', subtitle: 'Scroll Bg Wash + Slider' },
  { id: 'canyonCurtain', num: '19', name: 'Canyon Curtain', subtitle: 'Sharp Split + Photo Bands' },
  { id: 'ridgeHome', num: '20', name: 'Ridge Home', subtitle: 'Minimal Hero + Overlay Split' },
  { id: 'original', num: '00', name: 'Classic', subtitle: 'Original Scroll' },
];
