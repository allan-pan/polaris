import { tile } from '../tile';
import { tileDefault } from '../tileDefault';
import { tileMinMax } from '../tileMinMax';

import * as form from '../form';

import { Collapse } from '../collapse';
import { Tab } from '../tab';
import { TilePreview } from '../tilePreview';
import { Alert } from '../alert';

import { Control_helperText } from '../control/helperText';
import { Control_radio } from '../control/radio';
import { Control_radioGrid } from '../control/radioGrid';
import { Control_checkbox } from '../control/checkbox';
import { Control_sliderSlim } from '../control/sliderSlim';
import { Control_hex } from '../control/hex';
import { Control_text } from '../control/text';
import { Control_select } from '../control/select';

import { node } from '../../utility/node';
import { complexNode } from '../../utility/complexNode';
import { ordinalNumber } from '../../utility/ordinalNumber';

import './index.css';

export const TileForm = function({
  tileData = false
} = {}) {

  this.element = {
    form: node('form|class:tile-form'),
    main: node('div|class:tile-form-main'),
    aside: node('div|class:tile-form-aside')
  };

  this.selectOption = {};
  this.backgroundMode = {
    type: tileData.link.background.show ? 'image' : 'color'
  };

  if (this.backgroundMode.type === 'color') {
    tileData.link.color.by = 'custom';
  };

  this.selectOption.item = () => {

    const option = [];

    // one position for every tile, and one more at the end when adding a new tile
    let count = tile.all.length;

    if (tileData.type.new) {
      count++;
    };

    for (var i = 1; i <= Math.max(count, 1); i++) {

      option.push(ordinalNumber(i));

    };

    return option;

  };

  this.control = {};

  this.control.tile = {
    url: new Control_text({
      object: tileData.link,
      path: 'url',
      id: 'url',
      value: tileData.link.url,
      placeholder: 'https://www.example.com/',
      labelText: 'URL',
      action: () => {
        this.preview.update.assemble(tileData);
      }
    }),
    display: {
      alignment: new Control_radioGrid({
        object: tileData.link,
        radioGroup: [
          { id: 'toolbar-position-top-left', labelText: 'Top Left', value: 'top-left', position: 1 },
          { id: 'toolbar-position-top-center', labelText: 'Top Center', value: 'top-center', position: 2 },
          { id: 'toolbar-position-top-right', labelText: 'Top Right', value: 'top-right', position: 3 },
          { id: 'toolbar-position-center-left', labelText: 'Center Left', value: 'center-left', position: 4 },
          { id: 'toolbar-position-center-center', labelText: 'Center Center', value: 'center-center', position: 5 },
          { id: 'toolbar-position-center-right', labelText: 'Center Right', value: 'center-right', position: 6 },
          { id: 'toolbar-position-bottom-left', labelText: 'Bottom Left', value: 'bottom-left', position: 7 },
          { id: 'toolbar-position-bottom-center', labelText: 'Bottom Center', value: 'bottom-center', position: 8 },
          { id: 'toolbar-position-bottom-right', labelText: 'Bottom Right', value: 'bottom-right', position: 9 }
        ],
        label: 'Text alignment',
        groupName: 'display-alignment',
        path: 'display.alignment',
        gridSize: '3x3',
        action: () => {
          this.preview.update.assemble(tileData);
        }
      }),
      rotate: new Control_sliderSlim({
        object: tileData.link,
        path: 'display.rotate',
        id: 'display-rotate',
        labelText: 'Rotate',
        value: tileData.link.display.rotate,
        defaultValue: tileDefault.display.rotate,
        min: tileMinMax.display.rotate.min,
        max: tileMinMax.display.rotate.max,
        action: () => {
          this.preview.update.style(tileData);
        }
      }),
      translate: {
        label: form.label({
          text: 'Adjust Text position',
          noPadding: true
        }),
        x: new Control_sliderSlim({
          object: tileData.link,
          path: 'display.translate.x',
          id: 'display-translate-x',
          labelText: 'Horizontal',
          value: tileData.link.display.translate.x,
          defaultValue: tileDefault.display.translate.x,
          min: tileMinMax.display.translate.x.min,
          max: tileMinMax.display.translate.x.max,
          action: () => {
            this.preview.update.style(tileData);
          }
        }),
        y: new Control_sliderSlim({
          object: tileData.link,
          path: 'display.translate.y',
          id: 'display-translate-y',
          labelText: 'Vertical',
          value: tileData.link.display.translate.y,
          defaultValue: tileDefault.display.translate.y,
          min: tileMinMax.display.translate.y.min,
          max: tileMinMax.display.translate.y.max,
          action: () => {
            this.preview.update.style(tileData);
          }
        })
      },
      visual: {
        show: new Control_checkbox({
          object: tileData.link,
          path: 'display.visual.show',
          id: 'display-visual-show',
          labelText: 'Show Text',
          action: () => {
            this.disable();
            this.collapse.display.visual.update();
            this.preview.update.assemble(tileData);
          }
        }),
        size: new Control_sliderSlim({
          object: tileData.link,
          path: 'display.visual.size',
          id: 'display-visual-size',
          labelText: 'Text size',
          value: tileData.link.display.visual.size,
          defaultValue: tileDefault.display.visual.size,
          min: tileMinMax.display.visual.size.min,
          max: tileMinMax.display.visual.size.max,
          action: () => {
            this.preview.update.style(tileData);
          }
        }),
        letter: {
          text: new Control_text({
            object: tileData.link,
            path: 'display.visual.letter.text',
            id: 'display-visual-letter-text',
            value: tileData.link.display.visual.letter.text,
            placeholder: 'E',
            labelText: 'Tile letter',
            srOnly: true,
            action: () => {
              this.preview.update.assemble(tileData);
            }
          })
        },
      },
    },
    accent: {
      custom: new Control_checkbox({
        object: { enabled: tileData.link.accent.by === 'custom' },
        path: 'enabled',
        id: 'accent-custom',
        labelText: 'Custom text colour',
        action: () => {
          tileData.link.accent.by = this.control.tile.accent.custom.checked() ? 'custom' : 'theme';
          this.disable();
          this.preview.update.assemble(tileData);
        }
      }),
      color: new Control_hex({
        object: tileData.link,
        path: 'accent',
        id: 'accent',
        labelText: 'Text colour',
        srOnly: true,
        defaultValue: tileDefault.accent.rgb,
        action: () => {
          this.preview.update.style(tileData);
        }
      })
    },
    color: {
      mode: new Control_radio({
        object: this.backgroundMode,
        radioGroup: [
          { id: 'background-type-color', labelText: 'Solid colour', value: 'color' },
          { id: 'background-type-image', labelText: 'Image', value: 'image' }
        ],
        groupName: 'tile-background-type',
        path: 'type',
        action: () => {
          tileData.link.background.show = this.backgroundMode.type === 'image';
          tileData.link.background.type = this.backgroundMode.type;
          if (this.backgroundMode.type === 'color') {
            tileData.link.color.by = 'custom';
          };
          this.disable();
          this.preview.update.assemble(tileData);
        }
      }),
      color: new Control_hex({
        object: tileData.link,
        path: 'color',
        id: 'color',
        labelText: 'Colour',
        srOnly: true,
        hsl: true,
        defaultValue: tileDefault.color.rgb,
        action: () => {
          this.preview.update.style(tileData);
        }
      }),
    },
    background: {
      image: {
        url: new Control_text({
          object: tileData.link,
          path: 'background.image.url',
          id: 'background-image-url',
          value: tileData.link.background.image.url,
          placeholder: 'https://www.example.com/image.jpg',
          labelText: 'Background image URL',
          srOnly: true,
          action: () => {
            this.preview.update.assemble(tileData);
          }
        })
      },
    },
    shape: {
      wide: new Control_checkbox({
        object: tileData.link,
        path: 'shape.wide',
        id: 'shape-wide',
        labelText: 'Wide tile',
        description: 'Tile tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(tileData);
        }
      }),
      tall: new Control_checkbox({
        object: tileData.link,
        path: 'shape.tall',
        id: 'shape-tall',
        labelText: 'Tall tile',
        description: 'Tile tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(tileData);
        }
      })
    }
  };

  this.control.position = new Control_select({
    object: tileData,
    path: 'position.destination',
    id: 'position-destination',
    labelText: 'Position',
    option: this.selectOption.item(),
    selected: tileData.position.destination
  });

  this.control.propagate = {};

  this.control.propagate.visual = new Control_checkbox({
    object: tileData.propagate,
    path: 'display',
    id: 'apply-to-all-display',
    labelText: 'Apply text settings to all other tiles'
  });

  this.control.propagate.visualAlert = new Alert({
    children: [this.control.propagate.visual.wrap()]
  });

  this.control.propagate.layout = new Control_checkbox({
    object: tileData.propagate,
    path: 'layout',
    id: 'apply-to-all-layout',
    labelText: 'Apply tile shape to all other tiles'
  });

  this.control.propagate.layoutAlert = new Alert({
    children: [this.control.propagate.layout.wrap()]
  });

  this.control.propagate.theme = new Control_checkbox({
    object: tileData.propagate,
    path: 'theme',
    id: 'apply-to-all-theme',
    labelText: 'Apply theme settings to all other tiles'
  });

  this.control.propagate.themeAlert = new Alert({
    children: [this.control.propagate.theme.wrap()]
  });

  this.helper = {
    tile: {
      background: {
        image: new Control_helperText({
          text: ['Background image only supports a direct URL to an image file.']
        }),
      }
    }
  };

  this.area = {};

  this.area.display = {};

  this.area.display.visual = () => {
    return node('div', [
      form.wrap({
        children: [
          form.indent({
            children: [
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      this.control.tile.display.visual.letter.text.wrap()
                    ]
                  })
                ]
              }),
            ]
          })
        ]
      })
    ]);
  };

  this.area.accent = () => {
    return node('div', [
      this.control.tile.accent.color.wrap()
    ]);
  };

  this.area.color = () => {
    return node('div', [
      this.control.tile.color.color.wrap()
    ]);
  };

  this.area.background = () => {
    return node('div', [
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.tile.background.image.url.wrap(),
              this.helper.tile.background.image.wrap()
            ]
          })
        ]
      })
    ]);
  };

  this.area.solidColor = () => {
    return node('div', [
      this.control.tile.color.color.wrap()
    ]);
  };

  this.area.visual = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h6:Text Settings|class:mb-4'),
            form.indent({
              children: [
                form.inline({
                  gap: 'small',
                  children: [
                    this.control.tile.display.visual.show.wrap(),
                    this.control.tile.display.visual.letter.text.wrap()
                  ]
                }),
                node('hr'),
                this.control.tile.display.visual.size.wrap(),
                node('hr'),
                this.control.tile.display.alignment.wrap(),
                node('hr'),
                form.wrap({
                  children: [
                    this.control.tile.display.translate.label
                  ]
                }),
                this.control.tile.display.translate.x.wrap(),
                this.control.tile.display.translate.y.wrap(),
                this.control.tile.display.rotate.wrap(),
                node('hr')
              ]
            }),
            node('h6:Tile Shape|class:mb-4'),
            form.indent({
              children: [
                this.control.tile.shape.wide.wrap(),
                this.control.tile.shape.tall.wrap(),
                node('hr'),
                this.control.propagate.visualAlert.wrap(),
                this.control.propagate.layoutAlert.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.address = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.tile.url.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.position = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.position.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.theme = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h6:Tile Background|class:mb-4'),
            form.indent({
              children: [
                this.control.tile.color.mode.radioSet[0].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.tile.color.color.wrap()
                      ]
                    })
                  ]
                }),
                this.control.tile.color.mode.radioSet[1].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.tile.background.image.url.wrap(),
                        this.helper.tile.background.image.wrap()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.tile.accent.custom.wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.tile.accent.color.wrap()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.propagate.themeAlert.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.collapse = {
    display: {
      visual: new Collapse({
        type: 'checkbox',
        checkbox: this.control.tile.display.visual.show,
        target: [{
          content: this.area.display.visual()
        }]
      }),
    },
  };

  this.tab = new Tab({
    group: [{
      tabText: 'Details',
      area: node('div|class:tile-form-url', [
        this.area.address(),
        this.area.position()
      ]),
      active: true
    }, {
      tabText: 'Display',
      area: this.area.visual(),
      active: false
    }, {
      tabText: 'Theme',
      area: this.area.theme(),
      active: false
    }]
  });

  this.preview = new TilePreview({ tileData: tileData });

  this.disable = () => {

    if (tileData.link.display.visual.show) {
      this.control.tile.display.visual.letter.text.enable();
      this.control.tile.display.visual.size.enable();

    } else {
      this.control.tile.display.visual.letter.text.disable();
      this.control.tile.display.visual.size.disable();
    };

    if (tileData.link.display.visual.show) {
      this.control.tile.display.translate.label.classList.remove('disabled');
      this.control.tile.display.translate.x.enable();
      this.control.tile.display.translate.y.enable();
      this.control.tile.display.rotate.enable();
      this.control.tile.display.alignment.enable();
    } else {
      this.control.tile.display.translate.label.classList.add('disabled');
      this.control.tile.display.translate.x.disable();
      this.control.tile.display.translate.y.disable();
      this.control.tile.display.rotate.disable();
      this.control.tile.display.alignment.disable();
    };

    if (this.backgroundMode.type === 'color') {
        this.control.tile.color.color.enable();
    } else {
      this.control.tile.color.color.disable();
    };

    if (this.control.tile.accent.custom.checked()) {
        this.control.tile.accent.color.enable();
    } else {
      this.control.tile.accent.color.disable();
    };

    this.control.tile.color.mode.enable();

    if (this.backgroundMode.type === 'image') {
      this.control.tile.background.image.url.enable();
      this.helper.tile.background.image.enable();
    } else {
      this.control.tile.background.image.url.disable();
      this.helper.tile.background.image.disable();
    };

  };

  this.update = () => {

    this.control.tile.display.visual.show.update();


    this.control.tile.display.visual.letter.text.update();


    this.control.tile.url.update();

  };

  this.assemble = () => {

    this.element.main.appendChild(this.tab.tab());

    this.element.aside.appendChild(this.preview.preview());

    this.element.form.appendChild(this.element.main);

    this.element.form.appendChild(this.element.aside);

    this.bind();

  };

  this.bind = () => {

    this.element.form.addEventListener('keydown', (event) => {

      if (event.keyCode == 13) { event.preventDefault(); return false; };

    });

  };

  this.form = () => {

    return this.element.form;

  };

  this.assemble();

  this.disable();

  this.update();

};
