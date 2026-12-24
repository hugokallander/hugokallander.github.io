import { projectPrint } from '../../lib/projectPrint';
import { projects, type ProjectMotif } from '../../projects';

export function getStaticPaths() {
  return projects.flatMap(({ motif }) => [
    { params: { motif }, props: { motif, compact:false } },
    { params: { motif: `${motif}-800` }, props: { motif, compact:true } },
  ]);
}

export async function GET({ props }: { props: { motif: ProjectMotif; compact: boolean } }) {
  const plate = await projectPrint(props.motif);
  // Reduce the finished print so the grain keeps its scale relative to the art.
  if (props.compact) plate.resize(800);
  const bytes = await plate.webp({quality:props.compact ? 76 : 68}).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
