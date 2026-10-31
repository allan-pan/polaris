import { state } from '../state';
import { tile } from '../tile';

import { Button } from '../button';
import { Modal } from '../modal';
import { StagedTile } from '../stagedTile';
import { TileForm } from '../tileForm';

import { node } from '../../utility/node';
import { complexNode } from '../../utility/complexNode';
import { isValidString } from '../../utility/isValidString';
import { trimString } from '../../utility/trimString';

const TileItem = function({
  tileData = {},
  preview = false
} = {}) {

  this.data = tileData;

  this.element = {
    tile: node('div|class:tile'),
    front: node('div|class:tile-front'),
    back: node('div|class:tile-back'),
    content: {
      link: node('a|class:tile-link,tabindex:1'),
      display: {
        wrap: node('div|class:tile-display-wrap'),
        display: node('div|class:tile-display'),
        visual: {
          visual: node('div|class:tile-display-visual'),
          letter: complexNode({ tag: 'div', text: tileData.link.display.visual.letter.text, attr: [{ key: 'class', value: 'tile-display-visual-letter' }] })
        },
      },
      background: {
        wrap: node('div|class:tile-background-wrap'),
        image: node('div|class:tile-background-image')
      }
    },
    url: {
      url: node('div|class:tile-url'),
      text: node('span|class:tile-url-text')
    },
    control: node('div|class:tile-control')
  };

  if (preview) { this.element.tile.classList.add('tile-preview'); };

  this.control = {};

  this.control.button = {
    left: new Button({
      text: 'Move this tile left',
      srOnly: true,
      iconName: 'arrowKeyboardLeft',
      style: ['link'],
      title: 'Move this tile left',
      classList: ['tile-control-button', 'tile-control-left'],
      func: () => {

        tileData.position.destination--;

        if (tileData.position.destination < 0) {
          tileData.position.destination = 0;
        };

        tile.item.mod.move(tileData);

        tile.render();


      }
    }),
    sort: new Button({
      text: 'Drag tile to reorder',
      srOnly: true,
      iconName: 'drag',
      style: ['link'],
      title: 'Drag tile to reorder',
      classList: ['tile-control-button', 'tile-control-sort']
    }),
    right: new Button({
      text: 'Move this tile right',
      srOnly: true,
      iconName: 'arrowKeyboardRight',
      style: ['link'],
      title: 'Move this tile right',
      classList: ['tile-control-button', 'tile-control-right'],
      func: () => {

        tileData.position.destination++;

        if (tileData.position.destination > tile.all.length - 1) {
          tileData.position.destination = tile.all.length - 1;
        };

        tile.item.mod.move(tileData);

        tile.render();


      }
    }),
    edit: new Button({
      text: 'Edit this tile',
      srOnly: true,
      iconName: 'edit',
      style: ['link'],
      title: 'Edit this tile',
      classList: ['tile-control-button', 'tile-control-edit'],
      func: () => {

        let newTileData = new StagedTile();

        newTileData.link = JSON.parse(JSON.stringify(tileData.link));

        newTileData.position = JSON.parse(JSON.stringify(tileData.position));

        newTileData.type.existing = true;

        const tileForm = new TileForm({ tileData: newTileData });

        const editModal = new Modal({
          heading: 'Edit tile',
          content: tileForm.form(),
          successText: 'Save',
          width: (state.get.current().tile.style === 'block') ? 60 : 70,
          maxHeight: true,
          successAction: () => {

            tile.item.mod.edit(newTileData);

            tile.item.mod.propagate(newTileData);

            tile.render();


          }
        });

        editModal.open();

        tileForm.tab.update();

      }
    }),
    remove: new Button({
      text: 'Remove this tile',
      srOnly: true,
      iconName: 'cross',
      style: ['link'],
      title: 'Remove this tile',
      classList: ['tile-control-button', 'tile-control-remove'],
      func: () => {

        const removeModal = new Modal({
          heading: 'Remove tile',
          content: 'Are you sure you want to remove this Tile? This can not be undone.',
          successText: 'Remove',
          width: 'small',
          successAction: () => {

            tile.item.mod.remove(tileData);

            tile.render();


          }
        });

        removeModal.open();

      }
    })
  };

  this.control.disable = () => {

    for (var key in this.control.button) {
      this.control.button[key].disable();
    };

    this.control.searchState();

  };

  this.control.enable = () => {

    for (var key in this.control.button) {
      this.control.button[key].enable();
    };

    this.control.searchState();

  };

  this.control.searchState = () => {

    if (state.get.current().tile.edit) {
      this.control.button.left.enable();
      this.control.button.right.enable();
      this.control.button.sort.enable();
    };

  };

  this.style = (newTileData) => {

    if (newTileData) {
      tileData = newTileData;
    };

    if (isValidString(tileData.link.url) && !preview) {
      this.element.content.link.setAttribute('href', trimString(tileData.link.url));
    } else {
      this.element.content.link.setAttribute('href', '#');
    };

    if (state.get.current().tile.newTab && !preview) {
      this.element.content.link.setAttribute('target', '_blank');
    };

    if (!preview) {
      this.element.tile.style.setProperty('--tile-transition-delay', tileData.position.origin.item);
    };

    if (preview) {
      const alignment = ['top-left', 'top-center', 'top-right', 'center-left', 'center-center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right'];

      alignment.forEach((item, i) => {
        this.element.tile.classList.remove('is-tile-alignment-' + item);
      });
    };

    this.element.tile.classList.add('is-tile-alignment-' + tileData.link.display.alignment);

    this.element.tile.style.setProperty('--tile-display-translate-x', tileData.link.display.translate.x);

    this.element.tile.style.setProperty('--tile-display-translate-y', tileData.link.display.translate.y);

    this.element.tile.style.setProperty('--tile-display-rotate', tileData.link.display.rotate);

    this.element.tile.style.setProperty('--tile-display-visual-size', tileData.link.display.visual.size);



    if (tileData.link.accent.by == 'custom') {

      this.element.tile.style.setProperty('--tile-accent-rgb-r', tileData.link.accent.rgb.r);

      this.element.tile.style.setProperty('--tile-accent-rgb-g', tileData.link.accent.rgb.g);

      this.element.tile.style.setProperty('--tile-accent-rgb-b', tileData.link.accent.rgb.b);

      this.element.tile.style.setProperty('--tile-accent', 'var(--tile-accent-rgb-r), var(--tile-accent-rgb-g), var(--tile-accent-rgb-b)');

      this.element.tile.style.setProperty('--tile-accent-text', '0, 0%, calc(((((var(--tile-accent-rgb-r) * var(--theme-t-r)) + (var(--tile-accent-rgb-g) * var(--theme-t-g)) + (var(--tile-accent-rgb-b) * var(--theme-t-b))) / 255) - var(--theme-t)) * -10000000%)');

      this.element.tile.style.setProperty('--tile-display-visual-color', 'var(--tile-accent)');

    };

    if (tileData.link.color.by == 'custom') {

      this.element.tile.style.setProperty('--theme-color-r', tileData.link.color.rgb.r);

      this.element.tile.style.setProperty('--theme-color-g', tileData.link.color.rgb.g);

      this.element.tile.style.setProperty('--theme-color-b', tileData.link.color.rgb.b);

      this.element.tile.style.setProperty('--theme-color-h', tileData.link.color.hsl.h);

      this.element.tile.style.setProperty('--theme-color-s', tileData.link.color.hsl.s);

      this.element.tile.style.setProperty('--theme-color-l', tileData.link.color.hsl.l);

      this.element.tile.style.setProperty('--theme-color', tileData.link.color.hsl.h + ', ' + tileData.link.color.hsl.s + '%, ' + tileData.link.color.hsl.l + '%');

      this.element.tile.style.setProperty('--theme-color-text', '0, 0%, calc(((((var(--theme-color-r) * var(--theme-t-r)) + (var(--theme-color-g) * var(--theme-t-g)) + (var(--theme-color-b) * var(--theme-t-b))) / 255) - var(--theme-t)) * -10000000%)');

      this.element.tile.style.setProperty('--tile-color', 'var(--theme-color)');

      this.element.tile.style.setProperty('--tile-color-focus-hover', 'var(--theme-color)');

      this.element.tile.style.setProperty('--tile-display-visual-color-focus-hover', 'var(--theme-color-text)');



      this.element.tile.style.setProperty('--button-link-text', 'var(--theme-color-text)');

      this.element.tile.style.setProperty('--button-link-text-focus-hover', 'var(--theme-color-text)');

      this.element.tile.style.setProperty('--button-link-text-active', 'var(--theme-color-text)');

      if (tileData.link.background.type == 'color') {
        this.element.tile.style.setProperty('--theme-tile-item-opacity', 100);
      } else {
        this.element.tile.style.removeProperty('--theme-tile-item-opacity');
      };

    };

    if (tileData.link.background.show) {
      switch (tileData.link.background.type) {
        case 'image':
          if (isValidString(tileData.link.background.image.url)) {
            this.element.tile.style.setProperty('--tile-background-image-url', 'url("' + trimString(tileData.link.background.image.url) + '")');
          };
          break;
      };
    };

    if (tileData.link.shape.tall) {
      this.element.tile.classList.add('tile-tall');
    };

    if (tileData.link.shape.wide) {
      this.element.tile.classList.add('tile-wide');
    };

  };

  this.assemble = () => {

    if (tileData.link.display.visual.show) {
      if (tileData.link.display.visual.show) {
        switch (tileData.link.display.visual.type) {
          case 'letter':
            if (isValidString(tileData.link.display.visual.letter.text)) {
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.letter);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
            };
            break;

            break;
        };
      };

      this.element.content.display.wrap.appendChild(this.element.content.display.display);

      this.element.content.link.appendChild(this.element.content.display.wrap);
    };

    if (tileData.link.background.show) {

      switch (tileData.link.background.type) {

        case 'image':

          this.element.content.background.wrap.appendChild(this.element.content.background.image);

          break;

      };

      this.element.content.link.appendChild(this.element.content.background.wrap);

    };

    this.element.tile.appendChild(this.element.front);

    this.element.tile.appendChild(this.element.back);

    this.element.front.appendChild(this.element.content.link);

    this.element.control.appendChild(this.control.button.left.button);

    this.element.control.appendChild(this.control.button.sort.button);

    this.element.control.appendChild(this.control.button.right.button);

    this.element.control.appendChild(this.control.button.edit.button);

    this.element.control.appendChild(this.control.button.remove.button);

    this.element.back.appendChild(this.element.control);

    if (isValidString(tileData.link.url)) {

      this.element.url.text.textContent = trimString(tileData.link.url).replace(/^https?\:\/\//i, '').replace('www.', '').replace(/\/+$/, '');

      this.element.url.text.title = trimString(tileData.link.url);

      this.element.url.url.appendChild(this.element.url.text);

      this.element.back.appendChild(this.element.url.url);

    };

    if (state.get.current().tile.edit) {
      this.control.enable();
    } else {
      this.control.disable();
    };

  };

  this.tile = () => {

    return this.element.tile;

  };

  this.update = (newTileData) => {

    this.style(newTileData);

  };

  this.assemble();

  this.style();

};

export { TileItem };
