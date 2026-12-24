import { projectPrint } from '../../lib/projectPrint';
import type { ProjectMotif } from '../../projects';

// Keep the full-grain raster plates for the local social card exporter.
export function getStaticPaths() {
  return import.meta.env.DEV
    ? ['hypha', 'bioengine', 'tandem', 'agents24'].map(motif => ({ params: { motif } }))
    : [];
}

export async function GET({ params }: { params: { motif: ProjectMotif } }) {
  const plate = await projectPrint(params.motif);
  const bytes = await plate.webp({quality:68}).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
