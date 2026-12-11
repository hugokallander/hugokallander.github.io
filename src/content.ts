export const author = {
  name: 'Hugo Dettner Källander',
  github: 'https://github.com/hugokallander',
  linkedin: 'https://www.linkedin.com/in/hugodk/',
  email: 'mailto:hugokallander@gmail.com',
};

export const posts = [
  {
    slug: 'evaluation-sets',
    cover: { src: '/images/stockholm.jpg', alt: 'Stockholm waterfront on an overcast morning' },
    title: 'What makes an evaluation set useful?',
    date: '2026-12-11',
    dateLabel: '11 Dec 2026',
    summary: 'Start with the cases you disagree about. They reveal more about the task than another hundred easy examples.',
    intro: 'A good evaluation set earns its keep when you have to choose between two plausible versions of a system. If it can’t help make that decision, a more precise aggregate score won’t save it.',
    sections: [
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
    cover: { src: '/images/stopwatch.jpg', alt: 'Steel stopwatch resting on squared paper' },
    title: 'Where the latency actually goes',
    date: '2026-12-04',
    dateLabel: '4 Dec 2026',
    summary: 'Before reaching for a faster model, look at the work your pipeline repeats and the tasks that wait for each other.',
    intro: 'A request can feel slow for reasons that have little to do with token generation. Look at a single trace and write down what the user is waiting for at each step.',
    sections: [
      {
        heading: 'Measure the whole request',
        body: 'Record time spent preparing input, waiting on downstream services, generating output, and checking the result. Inspect a few ordinary requests and a few slow ones. When one operation shows up in every slow trace, you have a concrete place to look.',
      },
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
    cover: { src: '/images/desk.jpg', alt: 'Keyboard, green notebook, and pencil on a white desk' },
    title: 'Agent tools a team will actually use',
    date: '2026-11-27',
    dateLabel: '27 Nov 2026',
    summary: 'The best tool often starts with a small, well-understood task and a clean handoff back to the developer.',
    intro: 'The tools worth keeping tend to have one thing in common: everyone already knows the job they’re meant to do. The gap is between knowing the job and repeating it reliably.',
    sections: [
      {
        heading: 'Start with an existing routine',
        body: 'Watch someone do the task once. Find the parts they repeat and the parts that require judgment. The repeated steps are a promising first version. Keep the judgment visible so a teammate can see where their attention is needed.',
      },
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
] as const;
