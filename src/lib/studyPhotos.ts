import type { PostMotif } from '../content';
import type { ProjectMotif } from '../projects';
import bioengine from '../assets/photos/bioengine.png';
import modelhub from '../assets/photos/modelhub.jpg';
import safecolab from '../assets/photos/safecolab.jpg';
import agents24 from '../assets/photos/agents24.jpg';
import pantheon from '../assets/photos/pantheon.jpg';
import artifact from '../assets/photos/artifact.jpg';
import weaviate from '../assets/photos/weaviate.jpg';
import hypha from '../assets/photos/hypha.jpg';
import dpo from '../assets/photos/dpo.jpg';
import ptex from '../assets/photos/ptex.jpg';
import runes from '../assets/photos/runes.jpg';
import evaluation from '../assets/photos/eval.jpg';
import ruler from '../assets/photos/ruler.jpg';
import tools from '../assets/photos/tools.jpg';

const licenses = {
  'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/',
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

function photo(image: ImageMetadata, file: string, title: string, author: string, license: keyof typeof licenses, focus = '50% 50%') {
  const source = 'https://commons.wikimedia.org/wiki/File:' + file;
  return { image, title, source, author, license, licenseUrl: licenses[license], focus };
}

// Local copies of Commons photographs for the design lab. Positions are
// relative to the source so the same subject survives narrow crops.
export const studyPhotos = {
  bioengine: photo(bioengine, 'DAPI-stained_nuclei_of_HaCaT_keratinocytes.png', 'DAPI-stained nuclei of HaCaT keratinocytes', 'Accuratelibrarian', 'CC BY-SA 4.0', '50% 44%'),
  modelhub: photo(modelhub, 'Stockholms_stadsbibliotek_rotundan.jpg', 'Stockholm Public Library rotunda', 'Bermax', 'Public domain', '50% 32%'),
  safecolab: photo(safecolab, 'Time_lock.agr.jpg', 'Time lock', 'ArnoldReinhold', 'CC BY-SA 4.0'),
  agents24: photo(agents24, 'Starling_murmuration.jpg', 'A murmuration of starlings at Gretna', 'Walter Baxter', 'CC BY-SA 2.0', '50% 57%'),
  pantheon: photo(pantheon, 'Dome_Interior_of_the_Pantheon,_Rome.jpg', 'Dome interior of the Pantheon, Rome', 'Julian Lupyan', 'CC0'),
  artifact: photo(artifact, 'Wooden_Card_Catalog_Furniture.jpg', 'Wooden card catalog', 'MarkBuckawicki', 'CC0'),
  weaviate: photo(weaviate, 'Diatoms_through_the_microscope.jpg', 'Diatoms through the microscope', 'Prof. Gordon T. Taylor, Stony Brook University', 'Public domain'),
  hypha: photo(hypha, 'Fungal_mycelium.jpg', 'Fungal mycelium', 'Ajay Kumar Chaurasiya', 'CC BY 4.0'),
  dpo: photo(dpo, 'Plantin_letterpress.jpg', 'Plantin letterpress type', 'France3470', 'CC BY-SA 3.0'),
  ptex: photo(ptex, 'The_glass_roof_of_the_Great_Court,_British_Museum_-_geograph.org.uk_-_484648.jpg', 'The glass roof of the Great Court, British Museum', 'Hugh Chevallier', 'CC BY-SA 2.0'),
  runes: photo(runes, 'Pine_forest_in_Sweden.jpg', 'Pine forest in Sweden', 'AB Tetra Pak', 'CC BY-SA 2.0'),
  eval: photo(evaluation, 'Measuring_Tape_-_Flickr_-_docoverachiever.jpg', 'Measuring Tape', 'Sheila Sund', 'CC BY 2.0'),
  ruler: photo(ruler, 'Motion_Blur_and_Relative_Velocity_in_a_Moving_Train.jpg', 'Motion Blur and Relative Velocity in a Moving Train', 'WarmaFiesta', 'CC BY 4.0'),
  tools: photo(tools, 'Rustic_tools_spread_across_a_weathered_wooden_workbench_showcasing_craftsmanship_and_utility.jpg', 'Tools on a weathered workbench', 'Shixart1985', 'CC BY 2.0'),
} satisfies Record<ProjectMotif | PostMotif, ReturnType<typeof photo>>;
