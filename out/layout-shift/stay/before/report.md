# Stay details with cache disabled (562.5 ms latency, 180000 B/s down, 84375 B/s up)

Each record includes dialog and room coordinates in CSS pixels, followed by load and interaction shifts. The choose and switch snapshots bracket the first room selection.

| Page | Width | Load CLS | Shifts | Interactive | After input |
|---|---|---|---|---|---|
| /#availability | 390 | 0.0003692077895824442 | 2 | 1 | 0 |

```json
{
  "data": [
    {
      "phase": "calendar",
      "t": 25923,
      "scrollY": 1244
    },
    {
      "phase": "open",
      "t": 27045,
      "dialog": {
        "x": 0,
        "y": 216.5,
        "width": 390,
        "height": 627.5,
        "top": 216.5,
        "right": 390,
        "bottom": 844,
        "left": 0
      },
      "scrollY": 1244
    },
    {
      "phase": "choose",
      "t": 27976,
      "dialog": {
        "x": 16,
        "y": 259.25,
        "width": 358,
        "height": 325.5,
        "top": 259.25,
        "right": 374,
        "bottom": 584.75,
        "left": 16
      },
      "room": {
        "x": 32,
        "y": 472.75,
        "width": 87.109375,
        "height": 44,
        "top": 472.75,
        "right": 119.109375,
        "bottom": 516.75,
        "left": 32
      },
      "scrollY": 1244
    },
    {
      "phase": "switch",
      "t": 28853,
      "dialog": {
        "x": 16,
        "y": 72.75,
        "width": 358,
        "height": 698.5,
        "top": 72.75,
        "right": 374,
        "bottom": 771.25,
        "left": 16
      },
      "room": {
        "x": 32,
        "y": 286.25,
        "width": 87.109375,
        "height": 44,
        "top": 286.25,
        "right": 119.109375,
        "bottom": 330.25,
        "left": 32
      },
      "scrollY": 1244
    },
    {
      "phase": "copy",
      "t": 29736,
      "dialog": {
        "x": 16,
        "y": 72.75,
        "width": 358,
        "height": 698.5,
        "top": 72.75,
        "right": 374,
        "bottom": 771.25,
        "left": 16
      },
      "room": {
        "x": 32,
        "y": 286.25,
        "width": 87.109375,
        "height": 44,
        "top": 286.25,
        "right": 119.109375,
        "bottom": 330.25,
        "left": 32
      },
      "scrollY": 1244
    },
    {
      "phase": "end",
      "t": 33603,
      "dialog": {
        "x": 16,
        "y": 72.75,
        "width": 358,
        "height": 698.5,
        "top": 72.75,
        "right": 374,
        "bottom": 771.25,
        "left": 16
      },
      "room": {
        "x": 32,
        "y": 286.25,
        "width": 87.109375,
        "height": 44,
        "top": 286.25,
        "right": 119.109375,
        "bottom": 330.25,
        "left": 32
      },
      "scrollY": 1244
    }
  ],
  "shifts": [
    {
      "time": 3363,
      "phase": "load",
      "value": 0.0003622966171538755,
      "afterInput": false,
      "sources": [
        {
          "node": "SECTION.mx-auto.mb-8.grid > H2#faqs-heading.font-display.text-4xl.sm:text-5xl > #text",
          "interactive": false,
          "from": {
            "x": 19.5,
            "y": 641.828125,
            "width": 351,
            "height": 47,
            "top": 641.828125,
            "right": 370.5,
            "bottom": 688.828125,
            "left": 19.5
          },
          "to": {
            "x": 19.5,
            "y": 638.828125,
            "width": 351,
            "height": 47,
            "top": 638.828125,
            "right": 370.5,
            "bottom": 685.828125,
            "left": 19.5
          }
        },
        {
          "node": "SECTION#availability.mx-auto.mb-8.max-w-6xl > H2#availability-heading.font-display.text-4xl.sm:text-5xl > #text",
          "interactive": false,
          "from": {
            "x": 34.5,
            "y": 38.828125,
            "width": 320,
            "height": 47,
            "top": 38.828125,
            "right": 354.5,
            "bottom": 85.828125,
            "left": 34.5
          },
          "to": {
            "x": 34.5,
            "y": 35.828125,
            "width": 320,
            "height": 47,
            "top": 35.828125,
            "right": 354.5,
            "bottom": 82.828125,
            "left": 34.5
          }
        }
      ]
    },
    {
      "time": 3654,
      "phase": "load",
      "value": 0.000006911172428568713,
      "afterInput": false,
      "sources": [
        {
          "node": "H3 > BUTTON#radix-_R_7eklrlb_.faq-trigger.tap-control.flex > svg.lucide.lucide-chevron-down.size-5",
          "interactive": true,
          "from": {
            "x": 342.5,
            "y": 835.828125,
            "width": 20,
            "height": 8.171875,
            "top": 835.828125,
            "right": 362.5,
            "bottom": 844,
            "left": 342.5
          },
          "to": {
            "x": 0,
            "y": 0,
            "width": 0,
            "height": 0,
            "top": 0,
            "right": 0,
            "bottom": 0,
            "left": 0
          }
        }
      ]
    }
  ]
}
```

| Page | Width | Load CLS | Shifts | Interactive | After input |
|---|---|---|---|---|---|
| /#availability | 1440 | 0.0006656560701597865 | 2 | 1 | 0 |

```json
{
  "data": [
    {
      "phase": "calendar",
      "t": 25844,
      "scrollY": 1434
    },
    {
      "phase": "open",
      "t": 26809,
      "dialog": {
        "x": 384,
        "y": 94.25,
        "width": 672,
        "height": 711.5,
        "top": 94.25,
        "right": 1056,
        "bottom": 805.75,
        "left": 384
      },
      "scrollY": 1434
    },
    {
      "phase": "choose",
      "t": 27654,
      "dialog": {
        "x": 496,
        "y": 287.25,
        "width": 448,
        "height": 325.5,
        "top": 287.25,
        "right": 944,
        "bottom": 612.75,
        "left": 496
      },
      "room": {
        "x": 512,
        "y": 500.75,
        "width": 87.109375,
        "height": 44,
        "top": 500.75,
        "right": 599.109375,
        "bottom": 544.75,
        "left": 512
      },
      "scrollY": 1434
    },
    {
      "phase": "switch",
      "t": 28506,
      "dialog": {
        "x": 496,
        "y": 100.75,
        "width": 448,
        "height": 698.5,
        "top": 100.75,
        "right": 944,
        "bottom": 799.25,
        "left": 496
      },
      "room": {
        "x": 512,
        "y": 314.25,
        "width": 87.109375,
        "height": 44,
        "top": 314.25,
        "right": 599.109375,
        "bottom": 358.25,
        "left": 512
      },
      "scrollY": 1434
    },
    {
      "phase": "copy",
      "t": 29335,
      "dialog": {
        "x": 496,
        "y": 100.75,
        "width": 448,
        "height": 698.5,
        "top": 100.75,
        "right": 944,
        "bottom": 799.25,
        "left": 496
      },
      "room": {
        "x": 512,
        "y": 314.25,
        "width": 87.109375,
        "height": 44,
        "top": 314.25,
        "right": 599.109375,
        "bottom": 358.25,
        "left": 512
      },
      "scrollY": 1434
    },
    {
      "phase": "end",
      "t": 33167,
      "dialog": {
        "x": 496,
        "y": 100.75,
        "width": 448,
        "height": 698.5,
        "top": 100.75,
        "right": 944,
        "bottom": 799.25,
        "left": 496
      },
      "room": {
        "x": 512,
        "y": 314.25,
        "width": 87.109375,
        "height": 44,
        "top": 314.25,
        "right": 599.109375,
        "bottom": 358.25,
        "left": 512
      },
      "scrollY": 1434
    }
  ],
  "shifts": [
    {
      "time": 3344,
      "phase": "load",
      "value": 0.0002313335905349794,
      "afterInput": false,
      "sources": [
        {
          "node": "SECTION#availability.mx-auto.mb-8.max-w-6xl > H2#availability-heading.font-display.text-4xl.sm:text-5xl > #text",
          "interactive": false,
          "from": {
            "x": 175,
            "y": 44,
            "width": 1089,
            "height": 63,
            "top": 44,
            "right": 1264,
            "bottom": 107,
            "left": 175
          },
          "to": {
            "x": 175,
            "y": 40,
            "width": 1089,
            "height": 63,
            "top": 40,
            "right": 1264,
            "bottom": 103,
            "left": 175
          }
        },
        {
          "node": "SECTION.mx-auto.mb-8.grid > H2#faqs-heading.font-display.text-4xl.sm:text-5xl > #text",
          "interactive": false,
          "from": {
            "x": 144,
            "y": 454.75,
            "width": 368,
            "height": 63,
            "top": 454.75,
            "right": 512,
            "bottom": 517.75,
            "left": 144
          },
          "to": {
            "x": 144,
            "y": 450.75,
            "width": 368,
            "height": 63,
            "top": 450.75,
            "right": 512,
            "bottom": 513.75,
            "left": 144
          }
        },
        {
          "node": "DIV.page-shell.flex.flex-col > H2#contact-heading.font-display.text-4xl.sm:text-5xl > #text",
          "interactive": false,
          "from": {
            "x": 128,
            "y": 856.75,
            "width": 224.109375,
            "height": 43.25,
            "top": 856.75,
            "right": 352.109375,
            "bottom": 900,
            "left": 128
          },
          "to": {
            "x": 128,
            "y": 852.75,
            "width": 170.21875,
            "height": 47.25,
            "top": 852.75,
            "right": 298.21875,
            "bottom": 900,
            "left": 128
          }
        }
      ]
    },
    {
      "time": 3709,
      "phase": "load",
      "value": 0.00043432247962480716,
      "afterInput": false,
      "sources": [
        {
          "node": "FOOTER#contact.bg-ink.text-paper > DIV.page-shell.flex.flex-col > ADDRESS.grid.grid-cols-[3rem_1fr].gap-x-2",
          "interactive": false,
          "from": {
            "x": 473.28125,
            "y": 860.75,
            "width": 838.71875,
            "height": 39.25,
            "top": 860.75,
            "right": 1312,
            "bottom": 900,
            "left": 473.28125
          },
          "to": {
            "x": 493.015625,
            "y": 860.75,
            "width": 818.984375,
            "height": 39.25,
            "top": 860.75,
            "right": 1312,
            "bottom": 900,
            "left": 493.015625
          }
        },
        {
          "node": "DIV.mt-3 > FORM.mt-5.flex.flex-wrap > BUTTON.tap-control.min-h-12.rounded-full",
          "interactive": true,
          "from": {
            "x": 566.484375,
            "y": 178,
            "width": 166.578125,
            "height": 48,
            "top": 178,
            "right": 733.0625,
            "bottom": 226,
            "left": 566.484375
          },
          "to": {
            "x": 570.21875,
            "y": 178,
            "width": 169.484375,
            "height": 48,
            "top": 178,
            "right": 739.703125,
            "bottom": 226,
            "left": 570.21875
          }
        }
      ]
    }
  ]
}
```
