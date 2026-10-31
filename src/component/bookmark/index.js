import { state } from '../state';
import { layout } from '../layout';

import { BookmarkTile } from '../bookmarkTile';
import { BookmarkEmpty } from '../bookmarkEmpty';
import { BookmarkForm } from '../bookmarkForm';
import { StagedBookmark } from '../stagedBookmark';
import { Modal } from '../modal';

import { node } from '../../utility/node';
import { clearChildNode } from '../../utility/clearChildNode';
import { applyCSSVar } from '../../utility/applyCSSVar';
import { applyCSSClass } from '../../utility/applyCSSClass';
import { applyCSSState } from '../../utility/applyCSSState';

import Sortable from 'sortablejs';

import './index.css';

const bookmark = {};

bookmark.element = {
  area: node('div|class:bookmark-area'),
  list: node('div|class:bookmark-list')
};

// default bookmarks come from the editable defaults.js
bookmark.all = JSON.parse(JSON.stringify(window.nightTabDefaults.bookmark));

bookmark.area = {
  render: () => {

    bookmark.element.area.appendChild(bookmark.element.list);

    layout.element.bookmark.appendChild(bookmark.element.area);

  }
};

bookmark.tile = {
  current: []
};

bookmark.item = {
  mod: {
    add: (bookmarkData) => {

      bookmark.all.splice(bookmarkData.position.destination, 0, bookmarkData.link);

    },
    edit: (bookmarkData) => {

      bookmark.all.splice(bookmarkData.position.origin, 1);

      bookmark.all.splice(bookmarkData.position.destination, 0, bookmarkData.link);

    },
    move: (bookmarkData) => {

      bookmarkData.link = bookmark.all.splice(bookmarkData.position.origin, 1)[0];

      bookmark.all.splice(bookmarkData.position.destination, 0, bookmarkData.link);

    },
    remove: (bookmarkData) => {

      bookmark.all.splice(bookmarkData.position.origin, 1);

    },
    propagate: (bookmarkData) => {

      if (bookmarkData.propagate.display || bookmarkData.propagate.layout || bookmarkData.propagate.theme) {

        bookmark.all.forEach((item, i) => {

          if (bookmarkData.propagate.display) {
            item.display.visual.show = bookmarkData.link.display.visual.show;
            item.display.name.show = bookmarkData.link.display.name.show;
          };

          if (bookmarkData.propagate.layout) {
            item.display.visual.size = bookmarkData.link.display.visual.size;
            item.display.name.size = bookmarkData.link.display.name.size;
            item.display.gutter = bookmarkData.link.display.gutter;
            item.display.rotate = bookmarkData.link.display.rotate;
            item.display.translate = bookmarkData.link.display.translate;
            item.display.alignment = bookmarkData.link.display.alignment;
            item.display.direction = bookmarkData.link.display.direction;
            item.display.order = bookmarkData.link.display.order;
          };

          if (bookmarkData.propagate.theme) {
            item.accent = bookmarkData.link.accent;
            item.color = bookmarkData.link.color;
          };

        });

      };

    }
  },
  render: () => {

    if (bookmark.all.length > 0) {

      bookmark.all.forEach((item, i) => {

        const currentBookmarkData = new StagedBookmark(item);

        currentBookmarkData.position.origin = i;

        currentBookmarkData.position.destination = i;

        const bookmarkTile = new BookmarkTile({ bookmarkData: currentBookmarkData });

        bookmarkTile.tile().index = i;

        bookmark.element.list.appendChild(bookmarkTile.tile());

        bookmark.tile.current.push(bookmarkTile);

      });

    } else {

      const bookmarkEmpty = new BookmarkEmpty();

      bookmark.element.list.appendChild(bookmarkEmpty.empty());

    };

  },
  clear: () => {

    bookmark.tile.current = [];

    clearChildNode(bookmark.element.list);

  }
};

bookmark.edit = {
  open: () => {

    state.get.current().bookmark.edit = true;

    bookmark.edit.render();

  },
  close: () => {

    state.get.current().bookmark.edit = false;

    bookmark.edit.render();

  },
  toggle: () => {

    if (state.get.current().bookmark.edit) {
      bookmark.edit.close();
    } else {
      bookmark.edit.open();
    };

  },
  render: () => {

    applyCSSState('bookmark.edit');

    if (bookmark.tile.current.length > 0) {

      bookmark.tile.current.forEach((item, i) => {

        if (state.get.current().bookmark.edit) {
          item.control.enable();
        } else {
          item.control.disable();
        };

      });

    };

  }
};

bookmark.add = {
  mod: {
    open: () => { state.get.current().bookmark.add = true; },
    close: () => { state.get.current().bookmark.add = false; }
  },
  render: () => {

    const newBookmarkData = new StagedBookmark();

    newBookmarkData.type.new = true;

    newBookmarkData.position.destination = bookmark.all.length;

    const bookmarkForm = new BookmarkForm({ bookmarkData: newBookmarkData });

    const addModal = new Modal({
      heading: 'Add a new Bookmark',
      content: bookmarkForm.form(),
      successText: 'Add',
      width: (state.get.current().bookmark.style === 'block') ? 60 : 70,
      maxHeight: true,
      openAction: () => {

        bookmark.add.mod.open();

      },
      closeAction: () => {

        bookmark.add.mod.close();

      },
      successAction: () => {

        newBookmarkData.link.timestamp = new Date().getTime();

        bookmark.item.mod.add(newBookmarkData);

        bookmark.item.mod.propagate(newBookmarkData);

        bookmark.add.mod.close();

        bookmark.render();

      },
      dismissAction: () => {

        bookmark.add.mod.close();

      }
    });

    addModal.open();

    bookmarkForm.tab.update();

  }
};

bookmark.sort = {
  sortable: null,
  bind: () => {

    bookmark.sort.sortable = Sortable.create(bookmark.element.list, {
      handle: '.bookmark-control-sort',
      ghostClass: 'bookmark-sort-placeholder',
      animation: 500,
      easing: 'cubic-bezier(0.8, 0.8, 0.4, 1.4)',
      filter: '.bookmark-empty',
      onEnd: (event) => {

        const newBookmarkData = new StagedBookmark();

        newBookmarkData.position.origin = event.oldIndex;

        newBookmarkData.position.destination = event.newIndex;

        newBookmarkData.type.existing = true;

        bookmark.item.mod.move(newBookmarkData);

        bookmark.render();

      }
    });

  }
};

// draw all the bookmark tiles again
bookmark.render = () => {

  bookmark.item.clear();

  bookmark.item.render();

  bookmark.sort.bind();

};

bookmark.init = () => {
  applyCSSVar([
    'bookmark.size'
  ]);
  applyCSSClass([
    'bookmark.item.justify',
    'bookmark.orientation',
    'bookmark.style'
  ]);
  applyCSSState([
    'bookmark.show',
    'bookmark.hoverScale.show',
    'bookmark.shadow.show',
    'bookmark.line.show',
    'bookmark.url.show'
  ]);
  bookmark.area.render();
  bookmark.add.mod.close();
  bookmark.render();
  bookmark.edit.render();
};

export { bookmark };
