import { TileItem } from '../tileItem';

import { node } from '../../utility/node';

import './index.css';

export const TilePreview = function({
  tileData = false
} = {}) {

  this.area = node('div|class:tile-preview-area');

  this.grid = node('div|class:tile-preview-grid');

  this.title = node('div|class:tile-preview-title small muted');

  this.shape = () => {

    if (tileData.link.shape.tall) {
      this.grid.classList.add('tile-preview-grid-tall');
    } else {
      this.grid.classList.remove('tile-preview-grid-tall');
    };

    if (tileData.link.shape.wide) {
      this.grid.classList.add('tile-preview-grid-wide');
    } else {
      this.grid.classList.remove('tile-preview-grid-wide');
    };

    if (tileData.link.shape.tall || tileData.link.shape.wide) {
      this.title.textContent = 'Preview (50% scale)';
    } else {
      this.title.textContent = 'Preview';
    };

  };

  this.tile = new TileItem({
    tileData: tileData,
    preview: true
  });

  this.update = {};

  this.update.style = (newTileData) => {
    tileData = newTileData;

    this.tile.update();

    this.shape();
  };

  this.update.assemble = (newTileData) => {
    tileData = newTileData;

    this.area.removeChild(this.title);

    this.grid.removeChild(this.tile.tile());

    this.tile = new TileItem({
      tileData: tileData,
      preview: true
    });

    this.shape();

    this.assemble();
  };

  this.assemble = () => {
    this.area.appendChild(this.title);

    this.grid.appendChild(this.tile.tile());

    this.area.appendChild(this.grid);

    this.shape(tileData);
  };

  this.assemble();

  this.preview = () => {
    return this.area;
  };

};
