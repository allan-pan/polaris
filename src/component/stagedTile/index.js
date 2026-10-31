import { tileDefault } from '../tileDefault';

export const StagedTile = function(tileData) {

  this.link = tileData || JSON.parse(JSON.stringify(tileDefault));

  // index of the tile in the list before and after a change
  this.position = { origin: 0, destination: 0 };

  this.type = { new: false, existing: false };

  this.propagate = { display: false, layout: false, theme: false };

};
