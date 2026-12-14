import swiftAndBirchImg from './assets/swift-and-birch.png';
import swiftAndBirchSvg from './assets/swift-and-birch.svg?raw';
import stopwatchImg from './assets/stopwatch.jpg';
import deskImg from './assets/desk.jpg';

export const author = {
  name: 'Hugo Dettner Källander',
  github: 'https://github.com/hugokallander',
  linkedin: 'https://www.linkedin.com/in/hugodk/',
  email: 'mailto:hugokallander@gmail.com',
};

type PostImage = {
  image: ImageMetadata;
  inlineSvg?: string;
  alt: string;
  fit?: 'contain';
};

type PostBlock = { body: string; heading?: string } | { image: PostImage };

export type PostMotif = 'runes' | 'eval' | 'ruler' | 'tools';

export const postMotifColors: Record<PostMotif, string> = {
  runes: '#9b2c24',
  eval: '#235a6b',
  ruler: '#4a4740',
  tools: '#385e47',
};

type Post = {
  slug: string;
  title: string;
  draft?: boolean;
  sample?: boolean;
  motif?: PostMotif;
  date: string;
  dateLabel: string;
  content: PostBlock[];
};

const allPosts: Post[] = [
  {
    slug: 'swedish-open-data-poke',
    title: 'I did not find any lost ruins in Sweden',
    draft: true,
    motif: 'runes',
    date: '2026-12-11',
    dateLabel: '11 December 2026',
    content: [
      { body: 'I saw that story about someone letting AI loose on satellite imagery in Mexico to uncover unmapped ancient structures, and wondered if anything similar was hiding in Sweden. Spoiler: mostly drainage ditches, plus a few mildly interesting patterns in public datasets.' },
      {
        heading: 'The archaeology detours',
        body: 'A LiDAR scan over Krycklan in Västerbotten flagged three depressions extending a known hunting-pit line, except the clearest one was already listed as a candidate by Skogsstyrelsen. Searching the same area for old sunken roads went 0 for 20 on historical paths and 20 for 20 on mapped drainage ditches, though 10 of 12 sampled ditch stretches showed up in circa-1960 aerial photos without clear symbols on the older printed maps. A charcoal-platform detector put its first registered match at rank 910, which felt like a polite hint to stop.',
      },
      {
        heading: 'Four things that held up better',
        body: 'So I told the agent to drop archaeology and wander across Swedish open data instead. Out of eight quick checks: in historical phenology records (1873–1949) paired by observer, site, and year, common swifts were reported a median 7 days after birch leaf-out south of 60°N (275 sites), and 3 days before at or north of 63°N (25 sites). Across 29 matched SMHI lakes, the mean recorded ice interval shrank from 168 days (1981–2000) to 149 (2006–2025). All eight southern sites lacked paired records in the mild 2019–20 winter, and a Sentinel-2 check failed its own control by calling about 99.8% of Vidöstern water during a recorded 2021 freeze.',
      },
      {
        image: {
          image: swiftAndBirchImg,
          inlineSvg: swiftAndBirchSvg,
          alt: 'Two-panel chart comparing reported common swift arrival with birch leaf-out across Swedish latitudes, shifting from a median of 7 days after south of 60°N to 3 days before at or north of 63°N',
          fit: 'contain',
        },
      },
      {
        body: 'In SMHI weather data (1,184 summer nights, 2013–2025), central Stockholm (Observatoriekullen) was a median 4.8°C warmer than Tullinge and 1.8°C warmer than Bromma on the 750 calm nights (≤ 2 m/s), falling to 0.7°C and 0.0°C on the 21 windy nights (≥ 5 m/s). Across 911 shared dates, two Ume River hydropower plants swung 64.3% and 34.1% of median daily flow within a day (10th–90th percentile), versus 1.35% and 1.60% at two unregulated Vindel River gauges. A quick Västerbotten Fornsök audit also found unknown condition listed for 78% of field-confirmed hunting-pit systems.',
      },
      {
        heading: 'How much of this was actually me',
        body: 'Very little. I mostly typed short nudges like “could you actually try this?”, “so nothing useful?”, and “continue”. OpenAI Codex (gpt-6.2-sol, extra high reasoning) picked the datasets, fetched the data, wrote and ran the scripts, caught its own failed controls, and made the charts, right up until it hit its usage limit in another tab working on this site. Google’s Gemini 4 Neon (extra high) then read the session log and wrote this draft. I haven’t re-run the numbers by hand, and a few series have caveats (unchecked SMHI quality flags on the lake-ice and hydropower rows, plus small northern and windy samples).',
      },
    ],
  },
  {
    slug: 'evaluation-sets',
    sample: true,
    title: 'What makes an evaluation set useful?',
    motif: 'eval',
    date: '2026-12-11',
    dateLabel: '11 December 2026',
    content: [
      { body: 'A good evaluation set earns its keep when you have to choose between two plausible versions of a system. If it can’t help make that decision, a more precise aggregate score won’t save it.' },
      {
        heading: 'Collect the disagreements',
        body: 'Keep a small collection of cases that prompt different answers from two sensible reviewers. Sometimes the input really is ambiguous. Sometimes your written policy leaves something unsaid. Either way, record why the reviewers disagreed before you settle on an expected answer.',
      },
      {
        heading: 'Separate frequency from consequence',
        body: 'Representative examples tell you how the system behaves on a typical day. Deliberately difficult examples tell you how it behaves when the stakes are higher or the input is unusual. Report those groups separately, so a change that helps with common cases can’t quietly hide a regression elsewhere.',
      },
      {
        heading: 'Keep the examples readable',
        body: 'Give each example a short rationale and enough context for someone else to reproduce the judgment. Keep the final scorecard small enough to discuss in a review. The most useful artifact is often a short list of changed outcomes, with enough detail to decide which changes are worth keeping.',
      },
    ],
  },
  {
    slug: 'where-the-latency-goes',
    sample: true,
    title: 'Where the latency actually goes',
    motif: 'ruler',
    date: '2026-12-04',
    dateLabel: '4 December 2026',
    content: [
      { body: 'A request can feel slow for reasons that have little to do with token generation. Look at a single trace and write down what the user is waiting for at each step.' },
      {
        heading: 'Measure the whole request',
        body: 'Record time spent preparing input, waiting on downstream services, generating output, and checking the result. Inspect a few ordinary requests and a few slow ones. When one operation shows up in every slow trace, you have a concrete place to look.',
      },
      { image: { image: stopwatchImg, alt: 'Steel stopwatch resting on squared paper' } },
      {
        heading: 'Count the work you repeat',
        body: 'Read through the pipeline as if you were paying for each call by hand. Which calls receive nearly the same information? Which ones can use an existing result? If two operations can run together, check that they truly have everything they need before changing the order.',
      },
      {
        heading: 'Read a few outputs after each change',
        body: 'Keep representative examples nearby while you optimise. A faster response matters only if the result still serves its purpose. Compare the changed outputs as well as the timings and leave a brief note about the trade-off for whoever revisits the code.',
      },
    ],
  },
  {
    slug: 'agent-tools-for-teams',
    sample: true,
    title: 'Agent tools a team will actually use',
    motif: 'tools',
    date: '2026-11-27',
    dateLabel: '27 November 2026',
    content: [
      { body: 'The tools worth keeping tend to have one thing in common: everyone already knows the job they’re meant to do. The gap is between knowing the job and repeating it reliably.' },
      {
        heading: 'Start with an existing routine',
        body: 'Watch someone do the task once. Find the parts they repeat and the parts that require judgment. The repeated steps are a promising first version. Keep the judgment visible so a teammate can see where their attention is needed.',
      },
      { image: { image: deskImg, alt: 'Keyboard, green notebook, and pencil on a white desk' } },
      {
        heading: 'Make the result easy to review',
        body: 'Put the output where the team already works and use the vocabulary they already use. Give each significant claim a source or a file location. If the tool can’t complete part of the task, say exactly which part is missing so a developer can pick it up.',
      },
      {
        heading: 'Keep a real example with the tool',
        body: 'A before-and-after example is often more useful than a long feature list. Pick a representative case teammates can run again and keep it current as the workflow changes. If the example stops making sense, revisit the tool’s role before adding new options.',
      },
    ],
  },
];

const showPreviewPosts = import.meta.env.MODE === 'development' || import.meta.env.PUBLIC_SHOW_PREVIEW_POSTS === 'true';

export const posts = showPreviewPosts ? allPosts : allPosts.filter((post) => !post.draft && !post.sample);

export function firstPostImage(post: Post) {
  return post.content.find((block) => 'image' in block)?.image;
}

export function postExcerpt(post: Post) {
  const opening = post.content.find((block) => 'body' in block)?.body ?? '';
  const words = opening.match(/\S+/g) ?? [];
  const limit = 45;
  if (words.length <= limit) return opening.trim();
  return words.slice(0, limit).join(' ').replace(/[.,!?:;…–—]+$/, '') + '…';
}
