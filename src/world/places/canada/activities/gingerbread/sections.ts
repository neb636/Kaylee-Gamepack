import { defineSections } from '../../../../kit/sections'

export default defineSections('canada', 'gingerbread', {
  title: "Santa's Gingerbread House",
  params: {
    mine: { default: '0', values: ['0', '1'], doc: 'Restore the design on this device, including on reload.' },
    hat: { default: 'red', values: ['red', 'antlers', 'crown'] },
    coat: { default: 'red', values: ['red', 'pink', 'green'] },
    icing: { default: 'pink', values: ['pink', 'mint', 'lilac', 'lemon'] },
  },
  sections: [
    { id: 'decorate', name: 'Pipe icing and stick on candy', params: ['icing'] },
    { id: 'dress', name: 'Dress Santa', params: ['hat', 'coat'] },
    { id: 'lights', name: 'Light up the village', params: ['hat', 'coat', 'icing'], links: [
      { label: 'Christmas lights', also: [{ label: 'Sugar plum Santa', params: { hat: 'crown', coat: 'pink', icing: 'lilac' } }] },
    ] },
  ],
})
