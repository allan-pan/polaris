import { bookmark } from '../bookmark';
import { bookmarkDefault } from '../bookmarkDefault';
import { bookmarkMinMax } from '../bookmarkMinMax';

import * as form from '../form';

import { Collapse } from '../collapse';
import { Tab } from '../tab';
import { BookmarkPreview } from '../bookmarkPreview';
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

export const BookmarkForm = function({
  bookmarkData = false
} = {}) {

  this.element = {
    form: node('form|class:bookmark-form'),
    main: node('div|class:bookmark-form-main'),
    aside: node('div|class:bookmark-form-aside')
  };

  this.selectOption = {};
  this.backgroundMode = {
    type: bookmarkData.link.background.show ? 'image' : 'color'
  };

  if (this.backgroundMode.type === 'color') {
    bookmarkData.link.color.by = 'custom';
  };

  this.selectOption.item = () => {

    const option = [];

    // one position for every bookmark, and one more at the end when adding a new bookmark
    let count = bookmark.all.length;

    if (bookmarkData.type.new) {
      count++;
    };

    for (var i = 1; i <= Math.max(count, 1); i++) {

      option.push(ordinalNumber(i));

    };

    return option;

  };

  this.control = {};

  this.control.bookmark = {
    url: new Control_text({
      object: bookmarkData.link,
      path: 'url',
      id: 'url',
      value: bookmarkData.link.url,
      placeholder: 'https://www.example.com/',
      labelText: 'URL',
      action: () => {
        this.preview.update.assemble(bookmarkData);
      }
    }),
    display: {
      alignment: new Control_radioGrid({
        object: bookmarkData.link,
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
          this.preview.update.assemble(bookmarkData);
        }
      }),
      rotate: new Control_sliderSlim({
        object: bookmarkData.link,
        path: 'display.rotate',
        id: 'display-rotate',
        labelText: 'Rotate',
        value: bookmarkData.link.display.rotate,
        defaultValue: bookmarkDefault.display.rotate,
        min: bookmarkMinMax.display.rotate.min,
        max: bookmarkMinMax.display.rotate.max,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
      translate: {
        label: form.label({
          text: 'Adjust Text position',
          noPadding: true
        }),
        x: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.translate.x',
          id: 'display-translate-x',
          labelText: 'Horizontal',
          value: bookmarkData.link.display.translate.x,
          defaultValue: bookmarkDefault.display.translate.x,
          min: bookmarkMinMax.display.translate.x.min,
          max: bookmarkMinMax.display.translate.x.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        }),
        y: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.translate.y',
          id: 'display-translate-y',
          labelText: 'Vertical',
          value: bookmarkData.link.display.translate.y,
          defaultValue: bookmarkDefault.display.translate.y,
          min: bookmarkMinMax.display.translate.y.min,
          max: bookmarkMinMax.display.translate.y.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        })
      },
      visual: {
        show: new Control_checkbox({
          object: bookmarkData.link,
          path: 'display.visual.show',
          id: 'display-visual-show',
          labelText: 'Show Text',
          action: () => {
            this.disable();
            this.collapse.display.visual.update();
            this.preview.update.assemble(bookmarkData);
          }
        }),
        size: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.visual.size',
          id: 'display-visual-size',
          labelText: 'Text size',
          value: bookmarkData.link.display.visual.size,
          defaultValue: bookmarkDefault.display.visual.size,
          min: bookmarkMinMax.display.visual.size.min,
          max: bookmarkMinMax.display.visual.size.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        }),
        letter: {
          text: new Control_text({
            object: bookmarkData.link,
            path: 'display.visual.letter.text',
            id: 'display-visual-letter-text',
            value: bookmarkData.link.display.visual.letter.text,
            placeholder: 'E',
            labelText: 'Bookmark letter',
            srOnly: true,
            action: () => {
              this.preview.update.assemble(bookmarkData);
            }
          })
        },
      },
    },
    accent: {
      custom: new Control_checkbox({
        object: { enabled: bookmarkData.link.accent.by === 'custom' },
        path: 'enabled',
        id: 'accent-custom',
        labelText: 'Custom text colour',
        action: () => {
          bookmarkData.link.accent.by = this.control.bookmark.accent.custom.checked() ? 'custom' : 'theme';
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      color: new Control_hex({
        object: bookmarkData.link,
        path: 'accent',
        id: 'accent',
        labelText: 'Text colour',
        srOnly: true,
        defaultValue: bookmarkDefault.accent.rgb,
        action: () => {
          this.preview.update.style(bookmarkData);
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
        groupName: 'bookmark-background-type',
        path: 'type',
        action: () => {
          bookmarkData.link.background.show = this.backgroundMode.type === 'image';
          bookmarkData.link.background.type = this.backgroundMode.type;
          if (this.backgroundMode.type === 'color') {
            bookmarkData.link.color.by = 'custom';
          };
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      color: new Control_hex({
        object: bookmarkData.link,
        path: 'color',
        id: 'color',
        labelText: 'Colour',
        srOnly: true,
        hsl: true,
        defaultValue: bookmarkDefault.color.rgb,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
    },
    background: {
      image: {
        url: new Control_text({
          object: bookmarkData.link,
          path: 'background.image.url',
          id: 'background-image-url',
          value: bookmarkData.link.background.image.url,
          placeholder: 'https://www.example.com/image.jpg',
          labelText: 'Background image URL',
          srOnly: true,
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        })
      },
    },
    shape: {
      wide: new Control_checkbox({
        object: bookmarkData.link,
        path: 'shape.wide',
        id: 'shape-wide',
        labelText: 'Wide tile',
        description: 'Bookmark tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      }),
      tall: new Control_checkbox({
        object: bookmarkData.link,
        path: 'shape.tall',
        id: 'shape-tall',
        labelText: 'Tall tile',
        description: 'Bookmark tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      })
    }
  };

  this.control.position = new Control_select({
    object: bookmarkData,
    path: 'position.destination',
    id: 'position-destination',
    labelText: 'Position',
    option: this.selectOption.item(),
    selected: bookmarkData.position.destination
  });

  this.control.propagate = {};

  this.control.propagate.visual = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'display',
    id: 'apply-to-all-display',
    labelText: 'Apply text settings to all other bookmarks'
  });

  this.control.propagate.visualAlert = new Alert({
    children: [this.control.propagate.visual.wrap()]
  });

  this.control.propagate.layout = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'layout',
    id: 'apply-to-all-layout',
    labelText: 'Apply tile shape to all other bookmarks'
  });

  this.control.propagate.layoutAlert = new Alert({
    children: [this.control.propagate.layout.wrap()]
  });

  this.control.propagate.theme = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'theme',
    id: 'apply-to-all-theme',
    labelText: 'Apply theme settings to all other bookmarks'
  });

  this.control.propagate.themeAlert = new Alert({
    children: [this.control.propagate.theme.wrap()]
  });

  this.helper = {
    bookmark: {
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
                      this.control.bookmark.display.visual.letter.text.wrap()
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
      this.control.bookmark.accent.color.wrap()
    ]);
  };

  this.area.color = () => {
    return node('div', [
      this.control.bookmark.color.color.wrap()
    ]);
  };

  this.area.background = () => {
    return node('div', [
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.background.image.url.wrap(),
              this.helper.bookmark.background.image.wrap()
            ]
          })
        ]
      })
    ]);
  };

  this.area.solidColor = () => {
    return node('div', [
      this.control.bookmark.color.color.wrap()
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
                    this.control.bookmark.display.visual.show.wrap(),
                    this.control.bookmark.display.visual.letter.text.wrap()
                  ]
                }),
                node('hr'),
                this.control.bookmark.display.visual.size.wrap(),
                node('hr'),
                this.control.bookmark.display.alignment.wrap(),
                node('hr'),
                form.wrap({
                  children: [
                    this.control.bookmark.display.translate.label
                  ]
                }),
                this.control.bookmark.display.translate.x.wrap(),
                this.control.bookmark.display.translate.y.wrap(),
                this.control.bookmark.display.rotate.wrap(),
                node('hr')
              ]
            }),
            node('h6:Tile Shape|class:mb-4'),
            form.indent({
              children: [
                this.control.bookmark.shape.wide.wrap(),
                this.control.bookmark.shape.tall.wrap(),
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
                this.control.bookmark.url.wrap()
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
            node('h6:Bookmark Background|class:mb-4'),
            form.indent({
              children: [
                this.control.bookmark.color.mode.radioSet[0].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.bookmark.color.color.wrap()
                      ]
                    })
                  ]
                }),
                this.control.bookmark.color.mode.radioSet[1].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.bookmark.background.image.url.wrap(),
                        this.helper.bookmark.background.image.wrap()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.bookmark.accent.custom.wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.bookmark.accent.color.wrap()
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
        checkbox: this.control.bookmark.display.visual.show,
        target: [{
          content: this.area.display.visual()
        }]
      }),
    },
  };

  this.tab = new Tab({
    group: [{
      tabText: 'Details',
      area: node('div|class:bookmark-form-url', [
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

  this.preview = new BookmarkPreview({ bookmarkData: bookmarkData });

  this.disable = () => {

    if (bookmarkData.link.display.visual.show) {
      this.control.bookmark.display.visual.letter.text.enable();
      this.control.bookmark.display.visual.size.enable();

    } else {
      this.control.bookmark.display.visual.letter.text.disable();
      this.control.bookmark.display.visual.size.disable();
    };

    if (bookmarkData.link.display.visual.show) {
      this.control.bookmark.display.translate.label.classList.remove('disabled');
      this.control.bookmark.display.translate.x.enable();
      this.control.bookmark.display.translate.y.enable();
      this.control.bookmark.display.rotate.enable();
      this.control.bookmark.display.alignment.enable();
    } else {
      this.control.bookmark.display.translate.label.classList.add('disabled');
      this.control.bookmark.display.translate.x.disable();
      this.control.bookmark.display.translate.y.disable();
      this.control.bookmark.display.rotate.disable();
      this.control.bookmark.display.alignment.disable();
    };

    if (this.backgroundMode.type === 'color') {
        this.control.bookmark.color.color.enable();
    } else {
      this.control.bookmark.color.color.disable();
    };

    if (this.control.bookmark.accent.custom.checked()) {
        this.control.bookmark.accent.color.enable();
    } else {
      this.control.bookmark.accent.color.disable();
    };

    this.control.bookmark.color.mode.enable();

    if (this.backgroundMode.type === 'image') {
      this.control.bookmark.background.image.url.enable();
      this.helper.bookmark.background.image.enable();
    } else {
      this.control.bookmark.background.image.url.disable();
      this.helper.bookmark.background.image.disable();
    };

  };

  this.update = () => {

    this.control.bookmark.display.visual.show.update();


    this.control.bookmark.display.visual.letter.text.update();


    this.control.bookmark.url.update();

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
