import { tile } from '../tile';

import { Button } from '../button';

import { node } from '../../utility/node';

import './index.css';

export const TileEmpty = function() {

  this.element = {
    empty: node('div|class:tile-empty'),
    control: node('div|class:tile-empty-control'),
    headline: node('p:No Tiles|class:tile-empty-headline small muted')
  };

  this.control = {};

  this.control.button = {
    tile: new Button({
      text: 'Add a new Tile',
      iconName: 'addTile',
      size: 'small',
      func: () => {
        tile.add.render();
      }
    })
  };

  this.assemble = () => {

    this.element.empty.appendChild(this.element.headline);

    this.element.control.appendChild(this.control.button.tile.button);

    this.element.empty.appendChild(this.element.control);

  };

  this.empty = () => {
    return this.element.empty;
  };

  this.assemble();

};
