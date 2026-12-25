export async function getStaticPaths() {
  const { portraits } = await import('../../lib/portraitSizes');
  return portraits.map(({hash, bytes}) => ({params: {hash}, props: {bytes}}));
}

export function GET({ props }: { props: { bytes: Uint8Array } }) {
  return new Response(new Uint8Array(props.bytes), { headers: { 'Content-Type': 'image/webp' } });
}
