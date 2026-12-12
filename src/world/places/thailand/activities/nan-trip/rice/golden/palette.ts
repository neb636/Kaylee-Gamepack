// What the rice farm is made of in the golden look (engine3d/surface.ts): each color the farm is built with, the
// surface it stands for, and its warmer, sunnier shade. The other looks draw the colors as they're written in farm.ts.
import { surfaces, type SurfaceTable } from '../../../../../../engine3d/surface'

const MADE_OF: SurfaceTable = {
  // Ground
  '#86CF78': ['grass', '#ABCA66'],
  '#7DC873': ['grass', '#A8C862'],
  '#7FC774': ['grass', '#A5C664'],
  '#E8B784': ['earth', '#D79C66'],
  '#DEC296': ['earth', '#E9C592'],
  '#B79E80': ['mud', '#BC9468'],
  '#A8876A': ['earth', '#A57C56'],
  '#8A6A4F': ['earth', '#7F5A3E'],
  '#9A8064': ['earth', '#B08A60'],
  '#8E7458': ['earth', '#7A5A3E'],
  '#C9C0D6': ['earth', '#D8CFC8'],
  '#B7AFC6': ['earth', '#BDB2AC'],
  '#6DBB63': ['grass', '#8DBD4A'],
  '#7FCB6A': ['grass', '#A4D352'],
  '#86CF73': ['grass', '#B0D65A'],
  '#BFE4F7': ['soft', '#8FD2DC'],
  // Wood and bamboo
  '#C08A5B': ['wood', '#C68A55'],
  '#CF9B6A': ['wood', '#DDA468'],
  '#8C6248': ['wood', '#93623F'],
  '#B98A64': ['wood', '#C78F5C'],
  '#B98A62': ['wood', '#C9935E'],
  '#9E7A5E': ['wood', '#B07F56'],
  '#9A6E52': ['wood', '#A87350'],
  '#7E5E48': ['wood', '#80583C'],
  '#B9A26A': ['wood', '#D2B468'],
  '#9C8752': ['wood', '#B08F4C'],
  '#C9B57A': ['wood', '#E0C279'],
  '#A9CF6B': ['wood', '#B5CB62'],
  '#8DB35A': ['wood', '#98AC4C'],
  '#A6CC6A': ['wood', '#B4CB5E'],
  '#86AE52': ['wood', '#93A646'],
  // Straw and weaving
  '#EFCB72': ['straw', '#F3C969'],
  '#D9AE52': ['straw', '#DDA748'],
  '#EBCB86': ['straw', '#F0CB80'],
  '#C9A05E': ['straw', '#C99650'],
  '#DDB874': ['straw', '#E5BC70'],
  '#C49A58': ['straw', '#C8984F'],
  '#D3AB64': ['straw', '#D3A455'],
  '#C99A5B': ['straw', '#D09C56'],
  '#A87A45': ['straw', '#AC793F'],
  '#F5C84A': ['straw', '#F9C746'],
  '#EBCB72': ['straw', '#F2CC6C'],
  '#C9A04C': ['straw', '#CB9A42'],
  '#7A5A3A': ['straw', '#7C5634'],
  // The buffalo, a warmer grey
  '#6F6884': ['soft', '#7E7285'],
  '#9C93AE': ['soft', '#B0A0AE'],
}

/** The farm's modelling kit: geo.ts's own in the other looks. */
export const FARM_KIT = surfaces(MADE_OF)
