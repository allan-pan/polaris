import { state } from '../state';
import { data } from '../data';
import { layout } from '../layout';

import { TileItem } from '../tileItem';
import { TileEmpty } from '../tileEmpty';
import { TileForm } from '../tileForm';
import { StagedTile } from '../stagedTile';
import { Modal } from '../modal';

import { node } from '../../utility/node';
import { clearChildNode } from '../../utility/clearChildNode';
import { applyCSSVar } from '../../utility/applyCSSVar';
import { applyCSSClass } from '../../utility/applyCSSClass';
import { applyCSSState } from '../../utility/applyCSSState';

import Sortable from 'sortablejs';

import './index.css';

const tile = {};

tile.element = {
  area: node('div|class:tile-area'),
  list: node('div|class:tile-list')
};

// default tiles come from the editable defaults.js
tile.all = JSON.parse(JSON.stringify(window.polarisDefaults.tile));

tile.area = {
  render: () => {

    tile.element.area.appendChild(tile.element.list);

    layout.element.tile.appendChild(tile.element.area);

  }
};

tile.tile = {
  current: []
};

tile.item = {
  mod: {
    add: (tileData) => {

      tile.all.splice(tileData.position.destination, 0, tileData.link);
      data.save();

    },
    edit: (tileData) => {

      tile.all.splice(tileData.position.origin, 1);
      tile.all.splice(tileData.position.destination, 0, tileData.link);
      data.save();

    },
    move: (tileData) => {

      tileData.link = tile.all.splice(tileData.position.origin, 1)[0];

      tile.all.splice(tileData.position.destination, 0, tileData.link);
      data.save();

    },
    remove: (tileData) => {

      tile.all.splice(tileData.position.origin, 1);
      data.save();

    },
    propagate: (tileData) => {

      if (tileData.propagate.display || tileData.propagate.layout || tileData.propagate.theme) {

        tile.all.forEach((item, i) => {

          if (tileData.propagate.display) {
            item.display.visual.show = tileData.link.display.visual.show;
            item.display.visual.size = tileData.link.display.visual.size;
            item.display.alignment = tileData.link.display.alignment;
            item.display.translate = tileData.link.display.translate;
          };

          if (tileData.propagate.layout) {
            item.shape.wide = tileData.link.shape.wide;
            item.shape.tall = tileData.link.shape.tall;
          };

          if (tileData.propagate.theme) {
            item.accent = tileData.link.accent;
          };

        });

        data.save();
      };

    }
  },
  render: () => {

    if (tile.all.length > 0) {

      tile.all.forEach((item, i) => {

        const currentTileData = new StagedTile(item);

        currentTileData.position.origin = i;

        currentTileData.position.destination = i;

        const tileItem = new TileItem({ tileData: currentTileData });

        tileItem.tile().index = i;

        tile.element.list.appendChild(tileItem.tile());

        tile.tile.current.push(tileItem);

      });

    } else {

      const tileEmpty = new TileEmpty();

      tile.element.list.appendChild(tileEmpty.empty());

    };

  },
  clear: () => {

    tile.tile.current = [];

    clearChildNode(tile.element.list);

  }
};

tile.edit = {
  open: () => {

    state.get.current().tile.edit = true;

    tile.edit.render();

  },
  close: () => {

    state.get.current().tile.edit = false;

    tile.edit.render();

  },
  toggle: () => {

    if (state.get.current().tile.edit) {
      tile.edit.close();
    } else {
      tile.edit.open();
    };

  },
  render: () => {

    applyCSSState('tile.edit');

    if (tile.tile.current.length > 0) {

      tile.tile.current.forEach((item, i) => {

        if (state.get.current().tile.edit) {
          item.control.enable();
        } else {
          item.control.disable();
        };

      });

    };

  }
};

tile.add = {
  mod: {
    open: () => { state.get.current().tile.add = true; },
    close: () => { state.get.current().tile.add = false; }
  },
  render: () => {

    const newTileData = new StagedTile();

    newTileData.type.new = true;

    newTileData.position.destination = tile.all.length;

    const tileForm = new TileForm({ tileData: newTileData });

    const addModal = new Modal({
      heading: 'Add a new Tile',
      content: tileForm.form(),
      successText: 'Add',
      width: (state.get.current().tile.style === 'block') ? 60 : 70,
      maxHeight: true,
      openAction: () => {

        tile.add.mod.open();

      },
      closeAction: () => {

        tile.add.mod.close();

      },
      successAction: () => {

        newTileData.link.timestamp = new Date().getTime();

        tile.item.mod.add(newTileData);

        tile.item.mod.propagate(newTileData);

        tile.add.mod.close();

        tile.render();

      },
      dismissAction: () => {

        tile.add.mod.close();

      }
    });

    addModal.open();

    tileForm.tab.update();

  }
};

tile.sort = {
  sortable: null,
  bind: () => {

    tile.sort.sortable = Sortable.create(tile.element.list, {
      handle: '.tile-control-sort',
      ghostClass: 'tile-sort-placeholder',
      animation: 500,
      easing: 'cubic-bezier(0.8, 0.8, 0.4, 1.4)',
      filter: '.tile-empty',
      onEnd: (event) => {

        const newTileData = new StagedTile();

        newTileData.position.origin = event.oldIndex;

        newTileData.position.destination = event.newIndex;

        newTileData.type.existing = true;

        tile.item.mod.move(newTileData);

        tile.render();

      }
    });

  }
};

// draw all the tile tiles again
tile.render = () => {

  tile.item.clear();

  tile.item.render();

  tile.sort.bind();

  layout.tile.size();

};

tile.init = () => {
  applyCSSVar([
    'tile.size'
  ]);
  applyCSSClass([
    'tile.item.justify',
    'tile.orientation',
    'tile.style'
  ]);
  applyCSSState([
    'tile.show',
    'tile.hoverScale.show',
    'tile.shadow.show',
    'tile.line.show',
    'tile.url.show'
  ]);
  tile.area.render();
  tile.add.mod.close();
  tile.render();
  tile.edit.render();
};

export { tile };
