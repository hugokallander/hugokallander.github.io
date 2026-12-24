import { projectVector } from '../../lib/projectPrint';
import { projects, type ProjectMotif } from '../../projects';

export function getStaticPaths() {
  return projects.map(({ motif }) => ({ params: { motif } }));
}

export async function GET({ params }: { params: { motif: ProjectMotif } }) {
  return new Response(await projectVector(params.motif), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
}
