import bioengineImg from './assets/bioengine-clean.png';
import modelhubImg from './assets/riscale-modelhub.png';
import secureDatasetSharingImg from './assets/Secure_dataset_sharing.png';
import Agents24 from './assets/24agents.png';
import pantheonImg from './assets/pantheon.png';
import artifactsImg from './assets/hypha-artifact-clickpy.png';
import startupImg from './assets/hypha-weaviate-og.png';
import hyphaImg from './assets/hypha-logo-black.svg';
import dpoImg from './assets/dpo.png';
import ptexImg from './assets/ptex.png';

export interface Project {
  title: string;
  subtitle: string;
  role: string;
  date: string;
  description: string;
  image: ImageMetadata;
  url: string;
  fit?: 'contain' | 'cover-center';
}

export const projects: Project[] = [
  {
    title: "BioEngine",
    subtitle: "bioRxiv Paper on Agent-Readable Bioimage AI",
    role: "Co-author",
    date: "April 2026",
    description: "I co-authored a bioRxiv paper introducing BioEngine, a platform for scalable execution and adaptation of bioimage AI through agent-readable interfaces.",
    image: bioengineImg,
    fit: 'contain',
    url: "https://www.biorxiv.org/content/10.64898/2026.04.19.719496v1",
  },
  {
    title: "RI-SCALE Model Hub",
    subtitle: "AI Agent & Model Sharing Platform",
    role: "Creator",
    date: "Since February 2026",
    description: "A centralized platform for sharing scientific AI agents and models, which I architected and built for the RI-SCALE European research initiative.",
    image: modelhubImg,
    url: "https://modelhub.riscale.eu",
  },
  {
    title: "Safe Colab",
    subtitle: "AI-Protected Dataset Collaboration Platform",
    role: "Creator",
    date: "Since November 2025",
    description: "A secure collaboration platform for sensitive datasets. I designed the architecture to guarantee privacy through AI-enforced access controls.",
    image: secureDatasetSharingImg,
    url: "https://safe-colab.aicell.io",
  },
  {
    title: "24Agents",
    subtitle: "AI Agent & Tool Research Repository",
    role: "Creator",
    date: "Since September 2025",
    description: "A repository of zero-install, always-on AI agents and hundreds of scientific tools. I built the platform to democratize access to advanced research utilities.",
    image: Agents24,
    url: "https://24agents.aicell.io",
  },
  {
    title: "PantheonOS",
    subtitle: "AI Data Scientist",
    role: "Key Contributor",
    date: "August 2025",
    description: "An open-source ecosystem of scientific AI agents developed with Stanford. I engineered the critical communication layer using Hypha, enabling seamless agent interoperability.",
    image: pantheonImg,
    url: "https://pantheonos.stanford.edu",
  },
  {
    title: "Hypha Artifact",
    subtitle: "Filesystem API for Hypha Artifacts",
    role: "Creator",
    date: "Since May 2025",
    description: "A filesystem-like Python library for interacting with Hypha artifacts. I built it for Pyodide installation and as an intuitive API for AI agents. 17,000 downloads on PyPi.",
    image: artifactsImg,
    url: "https://clickpy.clickhouse.com/dashboard/hypha-artifact",
  },
  {
    title: "Hypha Weaviate",
    subtitle: "Vector Database Services for Hypha",
    role: "Creator",
    date: "Since March 2025",
    description: "AI-first integration of Weaviate into Hypha. I implemented fine-grained access control and virtual collections, enabling performant cell segmentation search.",
    image: startupImg,
    fit: 'contain',
    url: "https://github.com/aicell-lab/hypha-startup-services",
  },
  {
    title: "Hypha",
    subtitle: "AI-First Data Management System",
    role: "Key Contributor",
    date: "Since September 2024",
    description: "A serverless application platform designed for scalable AI workflows. I engineer core backend services and frontend interfaces, ensuring robust data management for scientific applications.",
    image: hyphaImg,
    url: "https://hypha.aicell.io",
  },
  {
    title: "DPO Titles",
    subtitle: "Engaging News Article Title Generator using DPO",
    role: "Author",
    date: "June 2024",
    description: "My master's thesis. In collaboration with the Norwegian newspaper Aftenposten, I fine-tuned a model to generate engaging article titles using Direct Preference Optimization (DPO).",
    image: dpoImg,
    fit: 'contain',
    url: "https://kth.diva-portal.org/smash/record.jsf?pid=diva2%3A1895800",
  },
  {
    title: "Ptex Traverse/Discard",
    subtitle: "Real-time Texture Rendering Without UV Unwrapping",
    role: "Author",
    date: "June 2022",
    description: "My bachelor's thesis. Two novel implementations of per-face texture mapping (Ptex) for real-time graphics applications without UV unwrapping.",
    image: ptexImg,
    fit: 'cover-center',
    url: "https://www.diva-portal.org/smash/record.jsf?pid=diva2%3A1701157&dswid=-3287",
  },
];
