export type ProjectMotif =
  | 'bioengine'
  | 'tandem'
  | 'modelhub'
  | 'safecolab'
  | 'agents24'
  | 'pantheon'
  | 'artifact'
  | 'weaviate'
  | 'hypha'
  | 'dpo'
  | 'ptex';

export const projectMotifColors: Record<ProjectMotif, string> = {
  bioengine: '#385e47',
  tandem: '#344d67',
  modelhub: '#235a6b',
  safecolab: '#4a4740',
  agents24: '#7c552c',
  pantheon: '#9b2c24',
  artifact: '#344d67',
  weaviate: '#235a6b',
  hypha: '#385e47',
  dpo: '#9b2c24',
  ptex: '#4a4740',
};

export interface Project {
  title: string;
  summary: string;
  subtitle: string;
  role: string;
  date: string;
  description: string;
  motif: ProjectMotif;
  url: string;
}

export const projects: Project[] = [
  {
    title: "Tandem Coding",
    summary: "I adapted Tandem Health’s medical code suggester for four coding systems used across Europe.",
    subtitle: "Medical Coding Assistant",
    role: "AI Engineer",
    date: "2026",
    description: "Tandem Health suggests medical codes from transcripts of clinical consultations. I adapted the suggester for CCAM, DT, ICPC-1 and KVÅ, now used across Europe. I also improved the suggestions while reducing latency and cost.",
    motif: 'tandem',
    url: "https://tandemhealth.ai/product/coding-assistant",
  },
  {
    title: "BioEngine",
    summary: "I co-authored a paper on how AI agents can run and adapt models for bioimage analysis.",
    subtitle: "bioRxiv Paper on Agent-Readable Bioimage AI",
    role: "Co-author",
    date: "April 2026",
    description: "A bioRxiv paper introducing BioEngine, a platform for scalable execution and adaptation of bioimage AI through agent-readable interfaces.",
    motif: 'bioengine',
    url: "https://www.biorxiv.org/content/10.64898/2026.04.19.719496v1",
  },
  {
    title: "RI-SCALE Model Hub",
    summary: "I built RI‑SCALE’s platform for researchers to share AI models and agents.",
    subtitle: "AI Agent & Model Sharing Platform",
    role: "Creator",
    date: "February – May 2026",
    description: "A centralized platform for sharing scientific AI agents and models, which I architected and built for the RI-SCALE European research initiative.",
    motif: 'modelhub',
    url: "https://modelhub.riscale.eu",
  },
  {
    title: "Safe Colab",
    summary: "I designed access controls so researchers could work together on sensitive datasets.",
    subtitle: "AI-Protected Dataset Collaboration Platform",
    role: "Creator",
    date: "November 2025 – May 2026",
    description: "A secure collaboration platform for sensitive datasets. I designed the architecture to guarantee privacy through AI-enforced access controls.",
    motif: 'safecolab',
    url: "https://safe-colab.aicell.io",
  },
  {
    title: "24Agents",
    summary: "I built a directory of AI agents and hundreds of scientific tools that run without a local install.",
    subtitle: "AI Agent & Tool Research Repository",
    role: "Creator",
    date: "September 2025 – May 2026",
    description: "A repository of zero-install, always-on AI agents and hundreds of scientific tools. I built the platform to democratize access to advanced research utilities.",
    motif: 'agents24',
    url: "https://24agents.aicell.io",
  },
  {
    title: "PantheonOS",
    summary: "I built the Hypha communication layer that connects scientific agents in PantheonOS.",
    subtitle: "AI Data Scientist",
    role: "Key Contributor",
    date: "August 2025",
    description: "An open-source ecosystem of scientific AI agents developed with Stanford. I engineered the critical communication layer using Hypha, enabling seamless agent interoperability.",
    motif: 'pantheon',
    url: "https://pantheonos.stanford.edu",
  },
  {
    title: "Hypha Artifact",
    summary: "I built a Python library that lets people and agents work with Hypha artifacts like files.",
    subtitle: "Filesystem API for Hypha Artifacts",
    role: "Creator",
    date: "May 2025 – May 2026",
    description: "A filesystem-like Python library for interacting with Hypha artifacts. I built it for Pyodide installation and as an intuitive API for AI agents. 17,000 downloads on PyPi.",
    motif: 'artifact',
    url: "https://clickpy.clickhouse.com/dashboard/hypha-artifact",
  },
  {
    title: "Hypha Weaviate",
    summary: "I integrated vector search into Hypha to help researchers find similar cell segmentations.",
    subtitle: "Vector Database Services for Hypha",
    role: "Creator",
    date: "March 2025 – May 2026",
    description: "AI-first integration of Weaviate into Hypha. I implemented fine-grained access control and virtual collections, enabling performant cell segmentation search.",
    motif: 'weaviate',
    url: "https://github.com/aicell-lab/hypha-startup-services",
  },
  {
    title: "Hypha",
    summary: "I developed services and interfaces for a serverless platform for scientific workflows.",
    subtitle: "AI-First Data Management System",
    role: "Key Contributor",
    date: "September 2024 – May 2026",
    description: "A serverless application platform designed for scalable AI workflows. I engineer core backend services and frontend interfaces, ensuring robust data management for scientific applications.",
    motif: 'hypha',
    url: "https://hypha.aicell.io",
  },
  {
    title: "DPO Titles",
    summary: "For my master’s thesis, I worked with Aftenposten to train a model to write newspaper headlines.",
    subtitle: "Engaging News Article Title Generator using DPO",
    role: "Author",
    date: "June 2024",
    description: "My master's thesis. In collaboration with the Norwegian newspaper Aftenposten, I fine-tuned a model to generate engaging article titles using Direct Preference Optimization (DPO).",
    motif: 'dpo',
    url: "https://kth.diva-portal.org/smash/record.jsf?pid=diva2%3A1895800",
  },
  {
    title: "Ptex Traverse/Discard",
    summary: "For my bachelor’s thesis, I tested two ways to map textures onto 3D surfaces without UV unwrapping.",
    subtitle: "Real-time Texture Rendering Without UV Unwrapping",
    role: "Author",
    date: "June 2022",
    description: "My bachelor's thesis. Two novel implementations of per-face texture mapping (Ptex) for real-time graphics applications without UV unwrapping.",
    motif: 'ptex',
    url: "https://www.diva-portal.org/smash/record.jsf?pid=diva2%3A1701157&dswid=-3287",
  },
];
