// Pammie's Casino machine definitions — carried over verbatim from s1/game/data/machines.js + machines-unlock.js.
// PLAY COINS ONLY. Exact RTP targets, paytables, weights, reels, rows, lines, bets, tiers, free games, bells, extras, and bonus logic.
export const OPEN_IDS = ["cats_of_the_world","magnolia_juke","whats_for_dinner","heartthrob_hunks","cartel_boss_lady","pacific_sundown","brandons_fishing_hole","heathers_hangout"];
export const XP_LV = [0,0,2000,6000,14000,24000,36000,50000,66000,84000,104000];
export const MACHINE_DATA = {
  "cats_of_the_world": {
    "id": "cats_of_the_world",
    "name": "Cats of the World",
    "rtp_target": 2.22199,
    "reels": 5,
    "rows": 3,
    "lines": 50,
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "MAINECOON",
      "SIAMESE",
      "PERSIAN",
      "RUSSIANBLUE",
      "A",
      "K",
      "Q",
      "J",
      "TEN",
      "BELL",
      "GLOBE"
    ],
    "paying": [
      "MAINECOON",
      "SIAMESE",
      "PERSIAN",
      "RUSSIANBLUE",
      "A",
      "K",
      "Q",
      "J",
      "TEN"
    ],
    "pays": {
      "MAINECOON": [
        0,
        0,
        0,
        15.3814,
        64.3224,
        307.629
      ],
      "SIAMESE": [
        0,
        0,
        0,
        12.5846,
        46.1442,
        190.1704
      ],
      "PERSIAN": [
        0,
        0,
        0,
        10.0684,
        30.7628,
        125.848
      ],
      "RUSSIANBLUE": [
        0,
        0,
        0,
        7.5522,
        25.1697,
        92.2884
      ],
      "A": [
        0,
        0,
        0,
        5.0329,
        12.5846,
        46.1442
      ],
      "K": [
        0,
        0,
        0,
        3.9146,
        10.0684,
        37.7543
      ],
      "Q": [
        0,
        0,
        0,
        3.0769,
        7.8292,
        30.7628
      ],
      "J": [
        0,
        0,
        0,
        2.5162,
        6.4313,
        25.1697
      ],
      "TEN": [
        0,
        0,
        0,
        1.6785,
        5.0329,
        19.5766
      ]
    },
    "weights": {
      "WILD": [
        0,
        1423,
        1423,
        1423,
        0
      ],
      "MAINECOON": [
        703,
        505,
        505,
        505,
        703
      ],
      "SIAMESE": [
        879,
        632,
        632,
        632,
        879
      ],
      "PERSIAN": [
        1055,
        755,
        755,
        755,
        1055
      ],
      "RUSSIANBLUE": [
        1231,
        881,
        881,
        881,
        1231
      ],
      "A": [
        965,
        739,
        739,
        739,
        965
      ],
      "K": [
        964,
        739,
        739,
        739,
        964
      ],
      "Q": [
        801,
        614,
        614,
        614,
        801
      ],
      "J": [
        801,
        614,
        614,
        614,
        801
      ],
      "TEN": [
        861,
        661,
        661,
        661,
        861
      ],
      "BELL": [
        1740,
        1526,
        1526,
        1526,
        1740
      ],
      "GLOBE": [
        0,
        911,
        911,
        911,
        0
      ]
    },
    "tiers": {
      "PURR": 5.285,
      "MEOW": 26,
      "ROAR": {
        "start": 132,
        "grow": 0.004
      },
      "CROWN": {
        "start": 1057,
        "grow": 0.003
      }
    },
    "lock": {
      "trigger": 6,
      "spins": 3,
      "land_p": 0.05
    },
    "free_games": {
      "count": 8,
      "giant": {
        "WILD": 12,
        "MAINECOON": 42,
        "SIAMESE": 42,
        "PERSIAN": 28,
        "RUSSIANBLUE": 28,
        "A": 140,
        "K": 140,
        "Q": 140,
        "J": 140,
        "TEN": 140,
        "BELL": 15
      },
      "entry": 8
    },
    "big_win": [
      20,
      50,
      100
    ],
    "bell_values": [
      [
        0.528,
        300
      ],
      [
        1.057,
        240
      ],
      [
        1.585,
        150
      ],
      [
        2.114,
        100
      ],
      [
        2.642,
        80
      ],
      [
        4.228,
        60
      ],
      [
        "PURR",
        40
      ],
      [
        "MEOW",
        8
      ],
      [
        "ROAR",
        1
      ]
    ],
    "extras": {
      "near_miss": {
        "name": "THREE BELLS",
        "blurb": "3, 4 or 5 gold bells pay a little treat. 6 or more still start LUCKY LIVES.",
        "kind": "count",
        "sym": "BELL",
        "pays": {
          "3": 0.08,
          "4": 0.15,
          "5": 0.25
        }
      },
      "coin_drop": {
        "name": "TREAT TOSS",
        "blurb": "A random toss of treats can land after any paid spin.",
        "p": 0.05661,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "YARN BASKET",
        "hint": "Pick a basket. One prize is yours.",
        "blurb": "A yarn basket appears now and then. Pick one basket to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "icon": "res://art/sym/BELL.png",
        "tiers": [
          [
            "Catnip",
            4,
            50
          ],
          [
            "Mouse Toy",
            7,
            30
          ],
          [
            "Silk Cushion",
            12,
            15
          ],
          [
            "Golden Collar",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "KITTY BANK",
        "blurb": "The Kitty Bank grows a little on every paid spin and can open on any spin.",
        "start": 1,
        "grow": 0.00868,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "GLOBE WHEEL",
        "hint": "Spin the globe. One prize is yours.",
        "blurb": "A globe wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Nap",
            4,
            36
          ],
          [
            "Treat",
            6,
            28
          ],
          [
            "Yarn",
            9,
            20
          ],
          [
            "Cushion",
            15,
            11
          ],
          [
            "Collar",
            25,
            4
          ],
          [
            "Crown",
            80,
            1
          ]
        ],
        "icon": "res://art/sym/GLOBE.png",
        "min": 4
      },
      "trail": {
        "name": "MOONLIT PATH",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A moonlit path can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Puddle",
            "pay": 1.6
          },
          {
            "name": "Flower",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Mouse",
            "pay": 4
          },
          {
            "name": "Lily",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Yarn",
            "pay": 6.4
          },
          {
            "name": "Cushion",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Moon",
            "pay": 24
          }
        ],
        "icon": "res://art/sym/GLOBE.png",
        "min": 4
      },
      "scratch": {
        "name": "LUCKY LICK",
        "hint": "Scratch the card. Three of a kind wins that prize.",
        "blurb": "A lucky card can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Milk",
            4,
            45
          ],
          [
            "Fish",
            8,
            35
          ],
          [
            "Bow",
            15,
            15
          ],
          [
            "Bell",
            50,
            5
          ]
        ],
        "icon": "res://art/sym/BELL.png",
        "min": 4
      }
    }
  },
  "magnolia_juke": {
    "id": "magnolia_juke",
    "name": "Magnolia Juke",
    "rtp_target": 2.41992,
    "reels": 5,
    "rows": 3,
    "mode": "ways",
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "FEDORA",
      "HARP",
      "BOURBON",
      "A",
      "K",
      "Q",
      "J",
      "TEN",
      "JUKEBOX",
      "RECORD"
    ],
    "paying": [
      "FEDORA",
      "HARP",
      "BOURBON",
      "A",
      "K",
      "Q",
      "J",
      "TEN"
    ],
    "wild": "WILD",
    "pays": {
      "FEDORA": [
        0,
        0,
        0,
        0.1531,
        0.4479,
        1.4332
      ],
      "HARP": [
        0,
        0,
        0,
        0.0897,
        0.3041,
        0.8955
      ],
      "BOURBON": [
        0,
        0,
        0,
        0.0709,
        0.224,
        0.7164
      ],
      "A": [
        0,
        0,
        0,
        0.0449,
        0.125,
        0.377
      ],
      "K": [
        0,
        0,
        0,
        0.0449,
        0.125,
        0.377
      ],
      "Q": [
        0,
        0,
        0,
        0.0298,
        0.0747,
        0.2425
      ],
      "J": [
        0,
        0,
        0,
        0.0298,
        0.0747,
        0.2425
      ],
      "TEN": [
        0,
        0,
        0,
        0.0223,
        0.0634,
        0.1791
      ]
    },
    "weights": {
      "WILD": [
        0,
        1138,
        1050,
        1138,
        0
      ],
      "FEDORA": [
        954,
        983,
        825,
        983,
        954
      ],
      "HARP": [
        1143,
        1175,
        987,
        1175,
        1143
      ],
      "BOURBON": [
        1333,
        1372,
        1149,
        1372,
        1333
      ],
      "A": [
        1083,
        1102,
        970,
        1102,
        1083
      ],
      "K": [
        1083,
        1102,
        970,
        1102,
        1083
      ],
      "Q": [
        852,
        866,
        763,
        866,
        852
      ],
      "J": [
        856,
        871,
        767,
        871,
        856
      ],
      "TEN": [
        938,
        954,
        840,
        954,
        938
      ],
      "JUKEBOX": [
        1325,
        0,
        1265,
        0,
        1325
      ],
      "RECORD": [
        432,
        438,
        412,
        438,
        432
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        648,
        615,
        648,
        0
      ],
      "FEDORA": [
        1302,
        1324,
        1222,
        1324,
        1302
      ],
      "HARP": [
        1546,
        1573,
        1451,
        1573,
        1546
      ],
      "BOURBON": [
        1790,
        1821,
        1680,
        1821,
        1790
      ],
      "A": [
        1079,
        1097,
        1012,
        1097,
        1079
      ],
      "K": [
        1079,
        1097,
        1012,
        1097,
        1079
      ],
      "Q": [
        771,
        784,
        724,
        784,
        771
      ],
      "J": [
        771,
        784,
        724,
        784,
        771
      ],
      "TEN": [
        857,
        871,
        804,
        871,
        857
      ],
      "JUKEBOX": [
        805,
        0,
        755,
        0,
        805
      ],
      "RECORD": [
        0,
        0,
        0,
        0,
        0
      ]
    },
    "scatter": {
      "sym": "JUKEBOX",
      "reels": [
        0,
        2,
        4
      ]
    },
    "free_spins": {
      "name": "ENCORE",
      "count": 10,
      "retrigger": 5,
      "max_total": 40,
      "mults": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10
      ],
      "collect_mult": 1,
      "entry": 8
    },
    "pick": {
      "sym": "RECORD",
      "trigger": 3,
      "name": "RECORD WALL",
      "tiers": [
        [
          "B-SIDE",
          3.425,
          52
        ],
        [
          "A-SIDE",
          9,
          30
        ],
        [
          "GOLD RECORD",
          34,
          14
        ],
        [
          "PLATINUM",
          342,
          4
        ]
      ]
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO JUKEBOXES",
        "blurb": "Jukeboxes on exactly two of reels 1, 3 and 5 pay a little tip. All three still start ENCORE.",
        "kind": "scatter_reels",
        "sym": "JUKEBOX",
        "reels": [
          0,
          2,
          4
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "TIP JAR",
        "blurb": "A random tip can drop after any paid spin.",
        "p": 0.07042,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "SET LIST",
        "hint": "Pick a song on the set list. One prize is yours.",
        "blurb": "A set list appears now and then. Pick one song to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "icon": "res://art/sym/juke/RECORD.png",
        "tiers": [
          [
            "Request",
            4,
            50
          ],
          [
            "Cover",
            7,
            30
          ],
          [
            "Live Take",
            12,
            15
          ],
          [
            "Headliner",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "GIG FUND",
        "blurb": "The Gig Fund grows a little on every paid spin and can pay out on any spin.",
        "start": 1,
        "grow": 0.012176,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "HIT WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A hit wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Request",
            4,
            36
          ],
          [
            "Hook",
            6,
            28
          ],
          [
            "Verse",
            9,
            20
          ],
          [
            "Chorus",
            15,
            11
          ],
          [
            "Solo",
            25,
            4
          ],
          [
            "Encore",
            80,
            1
          ]
        ],
        "icon": "res://art/sym/juke/RECORD.png",
        "min": 4
      },
      "trail": {
        "name": "BANDSTAND WALK",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A bandstand walk can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Step",
            "pay": 1.6
          },
          {
            "name": "Note",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Tip",
            "pay": 4
          },
          {
            "name": "Harmony",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Solo",
            "pay": 6.4
          },
          {
            "name": "Spotlight",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Encore",
            "pay": 24
          }
        ],
        "icon": "res://art/sym/juke/RECORD.png",
        "min": 4
      },
      "scratch": {
        "name": "GOLDEN TICKET",
        "hint": "Scratch the ticket. Three of a kind wins that prize.",
        "blurb": "A golden ticket can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Ticket",
            4,
            45
          ],
          [
            "Single",
            8,
            35
          ],
          [
            "EP",
            15,
            15
          ],
          [
            "Album",
            50,
            5
          ]
        ],
        "icon": "res://art/sym/juke/RECORD.png",
        "min": 4
      }
    }
  },
  "whats_for_dinner": {
    "id": "whats_for_dinner",
    "name": "What's for Dinner",
    "rtp_target": 2.33742,
    "reels": 5,
    "rows": 3,
    "mode": "lines",
    "lines": 25,
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "STEAK",
      "WINE",
      "PIE",
      "A",
      "K",
      "Q",
      "J",
      "TEN",
      "CLOCHE",
      "CHEF",
      "MENU"
    ],
    "paying": [
      "STEAK",
      "WINE",
      "PIE",
      "A",
      "K",
      "Q",
      "J",
      "TEN"
    ],
    "wild": "WILD",
    "pays": {
      "STEAK": [
        0,
        0,
        0,
        0.3678,
        1.2231,
        5.7044
      ],
      "WINE": [
        0,
        0,
        0,
        0.2858,
        0.9165,
        3.6665
      ],
      "PIE": [
        0,
        0,
        0,
        0.2044,
        0.6104,
        2.3439
      ],
      "A": [
        0,
        0,
        0,
        0.1432,
        0.306,
        1.2231
      ],
      "K": [
        0,
        0,
        0,
        0.1432,
        0.306,
        1.2231
      ],
      "Q": [
        0,
        0,
        0,
        0.0705,
        0.1836,
        0.7126
      ],
      "J": [
        0,
        0,
        0,
        0.0705,
        0.1836,
        0.7126
      ],
      "TEN": [
        0,
        0,
        0,
        0.0705,
        0.2044,
        0.5104
      ]
    },
    "weights": {
      "WILD": [
        0,
        1261,
        1261,
        1261,
        0
      ],
      "STEAK": [
        991,
        685,
        685,
        685,
        1073
      ],
      "WINE": [
        1131,
        784,
        784,
        784,
        1226
      ],
      "PIE": [
        1275,
        886,
        886,
        886,
        1378
      ],
      "A": [
        1252,
        967,
        967,
        967,
        1353
      ],
      "K": [
        1252,
        967,
        967,
        967,
        1353
      ],
      "Q": [
        1013,
        782,
        782,
        782,
        1095
      ],
      "J": [
        1013,
        782,
        782,
        782,
        1095
      ],
      "TEN": [
        1065,
        822,
        822,
        822,
        1153
      ],
      "CLOCHE": [
        1009,
        899,
        899,
        899,
        0
      ],
      "CHEF": [
        0,
        0,
        0,
        0,
        274
      ],
      "MENU": [
        0,
        1165,
        1165,
        1165,
        0
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        475,
        475,
        475,
        0
      ],
      "STEAK": [
        1184,
        1080,
        1080,
        1080,
        1270
      ],
      "WINE": [
        1353,
        1234,
        1234,
        1234,
        1451
      ],
      "PIE": [
        1522,
        1389,
        1389,
        1389,
        1633
      ],
      "A": [
        1059,
        966,
        966,
        966,
        1136
      ],
      "K": [
        1059,
        966,
        966,
        966,
        1136
      ],
      "Q": [
        748,
        682,
        682,
        682,
        802
      ],
      "J": [
        748,
        682,
        682,
        682,
        802
      ],
      "TEN": [
        795,
        725,
        725,
        725,
        852
      ],
      "CLOCHE": [
        1532,
        1420,
        1420,
        1420,
        0
      ],
      "CHEF": [
        0,
        0,
        0,
        0,
        916
      ],
      "MENU": [
        0,
        380,
        380,
        380,
        0
      ]
    },
    "scatter": {
      "sym": "MENU",
      "reels": [
        1,
        2,
        3
      ]
    },
    "free_spins": {
      "name": "SECOND HELPINGS",
      "count": 10,
      "retrigger": 4,
      "max_total": 40,
      "mults": [
        1
      ],
      "collect_mult": 2,
      "entry": 8
    },
    "collect": {
      "plate": "CLOCHE",
      "collector": "CHEF",
      "name": "ORDER UP",
      "values": [
        [
          0.547,
          3000
        ],
        [
          1.093,
          2400
        ],
        [
          1.64,
          1500
        ],
        [
          2.733,
          1000
        ],
        [
          4.372,
          500
        ],
        [
          5.465,
          350
        ],
        [
          "APPETIZER",
          220
        ],
        [
          "MAIN COURSE",
          60
        ],
        [
          "DESSERT",
          12
        ],
        [
          "CHEF'S TABLE",
          1
        ]
      ],
      "tiers": {
        "APPETIZER": 11,
        "MAIN COURSE": 27,
        "DESSERT": 109,
        "CHEF'S TABLE": 1093
      }
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO MENUS",
        "blurb": "Menus on exactly two of reels 2, 3 and 4 pay a little taste. All three still start SECOND HELPINGS.",
        "kind": "scatter_reels",
        "sym": "MENU",
        "reels": [
          1,
          2,
          3
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "DOGGIE BAG",
        "blurb": "A random leftover can come home after any paid spin.",
        "p": 0.08475,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "TAKEOUT MENU",
        "hint": "Pick a dish. One prize is yours.",
        "blurb": "A takeout menu appears now and then. Pick one dish to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "icon": "res://art/sym/dinner/MENU.png",
        "tiers": [
          [
            "Side",
            4,
            50
          ],
          [
            "Special",
            7,
            30
          ],
          [
            "Feast",
            12,
            15
          ],
          [
            "House Cake",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "SUNDAY POTLUCK",
        "blurb": "The Sunday Potluck grows a little on every paid spin and can be served on any spin.",
        "start": 1,
        "grow": 0.015799,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "DESSERT WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A dessert wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Cookie",
            4,
            36
          ],
          [
            "Pie",
            6,
            28
          ],
          [
            "Cobbler",
            9,
            20
          ],
          [
            "Cake",
            15,
            11
          ],
          [
            "Sundae",
            25,
            4
          ],
          [
            "Banquet",
            80,
            1
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "trail": {
        "name": "SUNDAY STROLL",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A Sunday stroll can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Porch",
            "pay": 1.6
          },
          {
            "name": "Garden",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Picnic",
            "pay": 4
          },
          {
            "name": "Kitchen",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Pantry",
            "pay": 6.4
          },
          {
            "name": "Table",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Feast",
            "pay": 24
          }
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "scratch": {
        "name": "RECIPE CARD",
        "hint": "Scratch the card. Three of a kind wins that prize.",
        "blurb": "A recipe card can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Snack",
            4,
            45
          ],
          [
            "Side",
            8,
            35
          ],
          [
            "Main",
            15,
            15
          ],
          [
            "Feast",
            50,
            5
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      }
    }
  },
  "heartthrob_hunks": {
    "id": "heartthrob_hunks",
    "name": "Heartthrob Hunks",
    "rtp_target": 2.36293,
    "reels": 5,
    "rows": 3,
    "mode": "lines",
    "lines": 40,
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "COWBOY",
      "FIREMAN",
      "LUMBERJACK",
      "SAILOR",
      "FLUTE",
      "K",
      "Q",
      "J",
      "ROSE",
      "BOOK"
    ],
    "paying": [
      "COWBOY",
      "FIREMAN",
      "LUMBERJACK",
      "SAILOR",
      "FLUTE",
      "K",
      "Q",
      "J"
    ],
    "wild": "WILD",
    "pays": {
      "COWBOY": [
        0,
        0,
        0,
        0.0683,
        0.3417,
        2.2779
      ],
      "FIREMAN": [
        0,
        0,
        0,
        0.0501,
        0.2278,
        1.3668
      ],
      "LUMBERJACK": [
        0,
        0,
        0,
        0.0365,
        0.1595,
        0.82
      ],
      "SAILOR": [
        0,
        0,
        0,
        0.0273,
        0.1139,
        0.5468
      ],
      "K": [
        0,
        0,
        0,
        0.0143,
        0.0308,
        0.1227
      ],
      "Q": [
        0,
        0,
        0,
        0.0071,
        0.0184,
        0.0715
      ],
      "J": [
        0,
        0,
        0,
        0.0071,
        0.0184,
        0.0715
      ],
      "FLUTE": [
        0,
        0,
        0,
        0.0204,
        0.0797,
        0.3189
      ]
    },
    "weights": {
      "WILD": [
        0,
        1541,
        1425,
        1541,
        0
      ],
      "COWBOY": [
        1423,
        1380,
        1211,
        1380,
        1423
      ],
      "FIREMAN": [
        1707,
        1656,
        1453,
        1656,
        1707
      ],
      "LUMBERJACK": [
        1992,
        1932,
        1695,
        1932,
        1992
      ],
      "SAILOR": [
        2276,
        2208,
        1937,
        2208,
        2276
      ],
      "FLUTE": [
        151,
        147,
        129,
        147,
        151
      ],
      "K": [
        389,
        377,
        331,
        377,
        389
      ],
      "Q": [
        148,
        143,
        126,
        143,
        148
      ],
      "J": [
        159,
        155,
        136,
        155,
        159
      ],
      "ROSE": [
        495,
        462,
        440,
        462,
        495
      ],
      "BOOK": [
        1260,
        0,
        1119,
        0,
        1260
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        769,
        724,
        769,
        0
      ],
      "COWBOY": [
        1647,
        1680,
        1528,
        1680,
        1647
      ],
      "FIREMAN": [
        1867,
        1904,
        1732,
        1904,
        1867
      ],
      "LUMBERJACK": [
        2086,
        2128,
        1935,
        2128,
        2086
      ],
      "SAILOR": [
        2306,
        2353,
        2139,
        2353,
        2306
      ],
      "FLUTE": [
        334,
        341,
        310,
        341,
        334
      ],
      "K": [
        501,
        511,
        465,
        511,
        501
      ],
      "Q": [
        154,
        157,
        143,
        157,
        154
      ],
      "J": [
        154,
        157,
        143,
        157,
        154
      ],
      "ROSE": [
        0,
        0,
        0,
        0,
        0
      ],
      "BOOK": [
        951,
        0,
        882,
        0,
        951
      ]
    },
    "scatter": {
      "sym": "BOOK",
      "reels": [
        0,
        2,
        4
      ]
    },
    "free_spins": {
      "name": "PAGE TURNER",
      "count": 10,
      "retrigger": 5,
      "max_total": 40,
      "mults": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10
      ],
      "collect_mult": 1,
      "entry": 8
    },
    "pick": {
      "sym": "ROSE",
      "trigger": 3,
      "name": "ROSE CEREMONY",
      "tiers": [
        [
          "WINK",
          1.571,
          52
        ],
        [
          "KISS",
          4,
          30
        ],
        [
          "ROMANCE",
          16,
          14
        ],
        [
          "TRUE LOVE",
          157,
          4
        ]
      ]
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO BOOKS",
        "blurb": "Books on exactly two of reels 1, 3 and 5 pay a little note. All three still start PAGE TURNER.",
        "kind": "scatter_reels",
        "sym": "BOOK",
        "reels": [
          0,
          2,
          4
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "FAN MAIL",
        "blurb": "A random bit of fan mail can arrive after any paid spin.",
        "p": 0.0798,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "ROSE BOX",
        "hint": "Pick a rose. One prize is yours.",
        "blurb": "A rose box appears now and then. Pick one rose to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "icon": "res://art/sym/hunks/ROSE.png",
        "tiers": [
          [
            "Postcard",
            4,
            50
          ],
          [
            "Autograph",
            7,
            30
          ],
          [
            "Bouquet",
            12,
            15
          ],
          [
            "Love Letter",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "TRUE-LOVE FUND",
        "blurb": "The True-Love Fund grows a little on every paid spin and can open on any spin.",
        "start": 1,
        "grow": 0.014547,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "HEART WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A heart wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Wave",
            4,
            36
          ],
          [
            "Note",
            6,
            28
          ],
          [
            "Kiss",
            9,
            20
          ],
          [
            "Date",
            15,
            11
          ],
          [
            "Bouquet",
            25,
            4
          ],
          [
            "Vow",
            80,
            1
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "trail": {
        "name": "DATE NIGHT PATH",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A date-night path can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Smile",
            "pay": 1.6
          },
          {
            "name": "Note",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Dance",
            "pay": 4
          },
          {
            "name": "Letter",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Rose",
            "pay": 6.4
          },
          {
            "name": "Kiss",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Vow",
            "pay": 24
          }
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "scratch": {
        "name": "LOVE NOTE",
        "hint": "Scratch the note. Three of a kind wins that prize.",
        "blurb": "A love note can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Hello",
            4,
            45
          ],
          [
            "Poem",
            8,
            35
          ],
          [
            "Promise",
            15,
            15
          ],
          [
            "Vow",
            50,
            5
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      }
    }
  },
  "cartel_boss_lady": {
    "id": "cartel_boss_lady",
    "name": "Cartel Boss Lady",
    "rtp_target": 2.38288,
    "reels": 5,
    "rows": 3,
    "mode": "ways",
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "CAR",
      "TEQUILA",
      "SHADES",
      "CHILI",
      "A",
      "K",
      "Q",
      "J",
      "BRIEFCASE",
      "BOSS",
      "HACIENDA"
    ],
    "paying": [
      "CAR",
      "TEQUILA",
      "SHADES",
      "CHILI",
      "A",
      "K",
      "Q",
      "J"
    ],
    "wild": "WILD",
    "pays": {
      "CAR": [
        0,
        0,
        0,
        0.0469,
        0.2344,
        1.5632
      ],
      "TEQUILA": [
        0,
        0,
        0,
        0.0351,
        0.1759,
        1.0161
      ],
      "SHADES": [
        0,
        0,
        0,
        0.0234,
        0.1172,
        0.6252
      ],
      "CHILI": [
        0,
        0,
        0,
        0.0176,
        0.0781,
        0.3908
      ],
      "A": [
        0,
        0,
        0,
        0.0093,
        0.0262,
        0.079
      ],
      "K": [
        0,
        0,
        0,
        0.0093,
        0.0262,
        0.079
      ],
      "Q": [
        0,
        0,
        0,
        0.0062,
        0.0157,
        0.0508
      ],
      "J": [
        0,
        0,
        0,
        0.0062,
        0.0157,
        0.0508
      ]
    },
    "weights": {
      "WILD": [
        0,
        1274,
        1274,
        1274,
        0
      ],
      "CAR": [
        1535,
        1135,
        1135,
        1135,
        1614
      ],
      "TEQUILA": [
        1842,
        1362,
        1362,
        1362,
        1937
      ],
      "SHADES": [
        2148,
        1589,
        1589,
        1589,
        2260
      ],
      "CHILI": [
        2455,
        1816,
        1816,
        1816,
        2583
      ],
      "A": [
        406,
        300,
        300,
        300,
        427
      ],
      "K": [
        457,
        338,
        338,
        338,
        480
      ],
      "Q": [
        198,
        146,
        146,
        146,
        208
      ],
      "J": [
        213,
        158,
        158,
        158,
        224
      ],
      "BRIEFCASE": [
        747,
        638,
        638,
        638,
        0
      ],
      "BOSS": [
        0,
        0,
        0,
        0,
        266
      ],
      "HACIENDA": [
        0,
        1245,
        1245,
        1245,
        0
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        588,
        588,
        588,
        0
      ],
      "CAR": [
        1502,
        1339,
        1339,
        1339,
        1621
      ],
      "TEQUILA": [
        1703,
        1517,
        1517,
        1517,
        1837
      ],
      "SHADES": [
        1903,
        1696,
        1696,
        1696,
        2053
      ],
      "CHILI": [
        2103,
        1874,
        1874,
        1874,
        2269
      ],
      "A": [
        497,
        443,
        443,
        443,
        536
      ],
      "K": [
        497,
        443,
        443,
        443,
        536
      ],
      "Q": [
        174,
        155,
        155,
        155,
        188
      ],
      "J": [
        174,
        155,
        155,
        155,
        188
      ],
      "BRIEFCASE": [
        1448,
        1318,
        1318,
        1318,
        0
      ],
      "BOSS": [
        0,
        0,
        0,
        0,
        774
      ],
      "HACIENDA": [
        0,
        474,
        474,
        474,
        0
      ]
    },
    "scatter": {
      "sym": "HACIENDA",
      "reels": [
        1,
        2,
        3
      ]
    },
    "free_spins": {
      "name": "HACIENDA PARTY",
      "count": 10,
      "retrigger": 4,
      "max_total": 40,
      "mults": [
        1
      ],
      "collect_mult": 2,
      "entry": 8
    },
    "collect": {
      "plate": "BRIEFCASE",
      "collector": "BOSS",
      "name": "BOSS'S CUT",
      "values": [
        [
          0.207,
          3000
        ],
        [
          0.413,
          2400
        ],
        [
          0.62,
          1500
        ],
        [
          1.033,
          1000
        ],
        [
          1.653,
          500
        ],
        [
          2.067,
          350
        ],
        [
          "PETTY CASH",
          220
        ],
        [
          "BIG BRIEFCASE",
          60
        ],
        [
          "THE VAULT",
          12
        ],
        [
          "LA JEFA",
          1
        ]
      ],
      "tiers": {
        "PETTY CASH": 4,
        "BIG BRIEFCASE": 10,
        "THE VAULT": 41,
        "LA JEFA": 413
      }
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO HACIENDAS",
        "blurb": "Haciendas on exactly two of reels 2, 3 and 4 pay a little tip. All three still start HACIENDA PARTY.",
        "kind": "scatter_reels",
        "sym": "HACIENDA",
        "reels": [
          1,
          2,
          3
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "STREET TIP",
        "blurb": "A random street tip can land after any paid spin.",
        "p": 0.07656,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "GIFT BAG",
        "hint": "Pick a bag. One prize is yours.",
        "blurb": "A gift bag appears now and then. Pick one bag to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "icon": "res://art/sym/cartel/HACIENDA.png",
        "tiers": [
          [
            "Token",
            4,
            50
          ],
          [
            "Favor",
            7,
            30
          ],
          [
            "Present",
            12,
            15
          ],
          [
            "Heirloom",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "HOUSE SAFE",
        "blurb": "The House Safe grows a little on every paid spin and can open on any spin.",
        "start": 1,
        "grow": 0.013726,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "PLAZA WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A plaza wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Coin",
            4,
            36
          ],
          [
            "Token",
            6,
            28
          ],
          [
            "Gift",
            9,
            20
          ],
          [
            "Jewel",
            15,
            11
          ],
          [
            "Key",
            25,
            4
          ],
          [
            "Crown",
            80,
            1
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "trail": {
        "name": "HACIENDA WALK",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A hacienda walk can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Gate",
            "pay": 1.6
          },
          {
            "name": "Courtyard",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Fountain",
            "pay": 4
          },
          {
            "name": "Garden",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Hall",
            "pay": 6.4
          },
          {
            "name": "Safe",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Vault",
            "pay": 24
          }
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      },
      "scratch": {
        "name": "SEALED LETTER",
        "hint": "Scratch the letter. Three of a kind wins that prize.",
        "blurb": "A sealed letter can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Stamp",
            4,
            45
          ],
          [
            "Seal",
            8,
            35
          ],
          [
            "Key",
            15,
            15
          ],
          [
            "Deed",
            50,
            5
          ]
        ],
        "icon": "res://art/ui/coin.png",
        "min": 4
      }
    }
  }
};
export const UNLOCK_DATA = {
  "pacific_sundown": {
    "id": "pacific_sundown",
    "name": "Pacific Sundown",
    "reels": 5,
    "rows": 3,
    "mode": "ways",
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "CONVERTIBLE",
      "PALM",
      "COCKTAIL",
      "A",
      "K",
      "Q",
      "J",
      "TEN",
      "SUNSET",
      "SEASHELL"
    ],
    "paying": [
      "CONVERTIBLE",
      "PALM",
      "COCKTAIL",
      "A",
      "K",
      "Q",
      "J",
      "TEN"
    ],
    "wild": "WILD",
    "pays": {
      "CONVERTIBLE": [
        0,
        0,
        0,
        0.1291,
        0.3776,
        1.2082
      ],
      "PALM": [
        0,
        0,
        0,
        0.0756,
        0.2564,
        0.7549
      ],
      "COCKTAIL": [
        0,
        0,
        0,
        0.0598,
        0.1888,
        0.604
      ],
      "A": [
        0,
        0,
        0,
        0.0379,
        0.1054,
        0.3178
      ],
      "K": [
        0,
        0,
        0,
        0.0379,
        0.1054,
        0.3178
      ],
      "Q": [
        0,
        0,
        0,
        0.0251,
        0.063,
        0.2044
      ],
      "J": [
        0,
        0,
        0,
        0.0251,
        0.063,
        0.2044
      ],
      "TEN": [
        0,
        0,
        0,
        0.0188,
        0.0534,
        0.151
      ]
    },
    "weights": {
      "WILD": [
        0,
        1138,
        1050,
        1138,
        0
      ],
      "CONVERTIBLE": [
        954,
        983,
        825,
        983,
        954
      ],
      "PALM": [
        1143,
        1175,
        987,
        1175,
        1143
      ],
      "COCKTAIL": [
        1333,
        1372,
        1149,
        1372,
        1333
      ],
      "A": [
        1083,
        1102,
        970,
        1102,
        1083
      ],
      "K": [
        1083,
        1102,
        970,
        1102,
        1083
      ],
      "Q": [
        852,
        866,
        763,
        866,
        852
      ],
      "J": [
        856,
        871,
        767,
        871,
        856
      ],
      "TEN": [
        938,
        954,
        840,
        954,
        938
      ],
      "SUNSET": [
        1325,
        0,
        1265,
        0,
        1325
      ],
      "SEASHELL": [
        432,
        438,
        412,
        438,
        432
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        648,
        615,
        648,
        0
      ],
      "CONVERTIBLE": [
        1302,
        1324,
        1222,
        1324,
        1302
      ],
      "PALM": [
        1546,
        1573,
        1451,
        1573,
        1546
      ],
      "COCKTAIL": [
        1790,
        1821,
        1680,
        1821,
        1790
      ],
      "A": [
        1079,
        1097,
        1012,
        1097,
        1079
      ],
      "K": [
        1079,
        1097,
        1012,
        1097,
        1079
      ],
      "Q": [
        771,
        784,
        724,
        784,
        771
      ],
      "J": [
        771,
        784,
        724,
        784,
        771
      ],
      "TEN": [
        857,
        871,
        804,
        871,
        857
      ],
      "SUNSET": [
        805,
        0,
        755,
        0,
        805
      ],
      "SEASHELL": [
        0,
        0,
        0,
        0,
        0
      ]
    },
    "scatter": {
      "sym": "SUNSET",
      "reels": [
        0,
        2,
        4
      ]
    },
    "free_spins": {
      "name": "GOLDEN HOUR",
      "count": 10,
      "retrigger": 5,
      "max_total": 40,
      "mults": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10
      ],
      "collect_mult": 1,
      "entry": 8
    },
    "pick": {
      "sym": "SEASHELL",
      "trigger": 3,
      "name": "SEASHELL SHORE",
      "tiers": [
        [
          "B-SIDE",
          3.425,
          52
        ],
        [
          "A-SIDE",
          9,
          30
        ],
        [
          "GOLD RECORD",
          34,
          14
        ],
        [
          "PLATINUM",
          342,
          4
        ]
      ]
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO SUNSETS",
        "blurb": "Sunsetes on exactly two of reels 1, 3 and 5 pay a little tip. All three still start GOLDEN HOUR.",
        "kind": "scatter_reels",
        "sym": "SUNSET",
        "reels": [
          0,
          2,
          4
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "BEACH TIP",
        "blurb": "A random tip can drop after any paid spin.",
        "p": 0.07042,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "SANDCASTLE",
        "hint": "Pick a tower on the sandcastle. One prize is yours.",
        "blurb": "A sandcastle appears now and then. Pick one tower to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "tiers": [
          [
            "Request",
            4,
            50
          ],
          [
            "Cover",
            7,
            30
          ],
          [
            "Live Take",
            12,
            15
          ],
          [
            "Headliner",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "TIDE POOL",
        "blurb": "The Tide Pool grows a little on every paid spin and can pay out on any spin.",
        "start": 1,
        "grow": 0.012176,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "SUNSET WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A hit wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Request",
            4,
            36
          ],
          [
            "Hook",
            6,
            28
          ],
          [
            "Verse",
            9,
            20
          ],
          [
            "Chorus",
            15,
            11
          ],
          [
            "Solo",
            25,
            4
          ],
          [
            "Encore",
            80,
            1
          ]
        ],
        "min": 4
      },
      "trail": {
        "name": "COAST ROAD",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A bandstand walk can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Step",
            "pay": 1.6
          },
          {
            "name": "Note",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Tip",
            "pay": 4
          },
          {
            "name": "Harmony",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Solo",
            "pay": 6.4
          },
          {
            "name": "Spotlight",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Encore",
            "pay": 24
          }
        ],
        "min": 4
      },
      "scratch": {
        "name": "POSTCARD",
        "hint": "Scratch the ticket. Three of a kind wins that prize.",
        "blurb": "A golden ticket can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Ticket",
            4,
            45
          ],
          [
            "Single",
            8,
            35
          ],
          [
            "EP",
            15,
            15
          ],
          [
            "Album",
            50,
            5
          ]
        ],
        "min": 4
      }
    },
    "rtp_target": 2.2374,
    "theme_from": "magnolia_juke"
  },
  "brandons_fishing_hole": {
    "id": "brandons_fishing_hole",
    "name": "Brandon's Fishing Hole",
    "reels": 5,
    "rows": 3,
    "mode": "lines",
    "lines": 25,
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "TROPHY",
      "BASS",
      "LURE",
      "A",
      "K",
      "Q",
      "J",
      "TEN",
      "NET",
      "BRANDON",
      "PIER"
    ],
    "paying": [
      "TROPHY",
      "BASS",
      "LURE",
      "A",
      "K",
      "Q",
      "J",
      "TEN"
    ],
    "wild": "WILD",
    "pays": {
      "TROPHY": [
        0,
        0,
        0,
        0.3616,
        1.2025,
        5.6081
      ],
      "BASS": [
        0,
        0,
        0,
        0.281,
        0.901,
        3.6046
      ],
      "LURE": [
        0,
        0,
        0,
        0.2009,
        0.6001,
        2.3043
      ],
      "A": [
        0,
        0,
        0,
        0.1408,
        0.3008,
        1.2025
      ],
      "K": [
        0,
        0,
        0,
        0.1408,
        0.3008,
        1.2025
      ],
      "Q": [
        0,
        0,
        0,
        0.0693,
        0.1805,
        0.7006
      ],
      "J": [
        0,
        0,
        0,
        0.0693,
        0.1805,
        0.7006
      ],
      "TEN": [
        0,
        0,
        0,
        0.0693,
        0.2009,
        0.5018
      ]
    },
    "weights": {
      "WILD": [
        0,
        1261,
        1261,
        1261,
        0
      ],
      "TROPHY": [
        991,
        685,
        685,
        685,
        1073
      ],
      "BASS": [
        1131,
        784,
        784,
        784,
        1226
      ],
      "LURE": [
        1275,
        886,
        886,
        886,
        1378
      ],
      "A": [
        1252,
        967,
        967,
        967,
        1353
      ],
      "K": [
        1252,
        967,
        967,
        967,
        1353
      ],
      "Q": [
        1013,
        782,
        782,
        782,
        1095
      ],
      "J": [
        1013,
        782,
        782,
        782,
        1095
      ],
      "TEN": [
        1065,
        822,
        822,
        822,
        1153
      ],
      "NET": [
        1009,
        899,
        899,
        899,
        0
      ],
      "BRANDON": [
        0,
        0,
        0,
        0,
        274
      ],
      "PIER": [
        0,
        1165,
        1165,
        1165,
        0
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        475,
        475,
        475,
        0
      ],
      "TROPHY": [
        1184,
        1080,
        1080,
        1080,
        1270
      ],
      "BASS": [
        1353,
        1234,
        1234,
        1234,
        1451
      ],
      "LURE": [
        1522,
        1389,
        1389,
        1389,
        1633
      ],
      "A": [
        1059,
        966,
        966,
        966,
        1136
      ],
      "K": [
        1059,
        966,
        966,
        966,
        1136
      ],
      "Q": [
        748,
        682,
        682,
        682,
        802
      ],
      "J": [
        748,
        682,
        682,
        682,
        802
      ],
      "TEN": [
        795,
        725,
        725,
        725,
        852
      ],
      "NET": [
        1532,
        1420,
        1420,
        1420,
        0
      ],
      "BRANDON": [
        0,
        0,
        0,
        0,
        916
      ],
      "PIER": [
        0,
        380,
        380,
        380,
        0
      ]
    },
    "scatter": {
      "sym": "PIER",
      "reels": [
        1,
        2,
        3
      ]
    },
    "free_spins": {
      "name": "BAYOU RUN",
      "count": 10,
      "retrigger": 4,
      "max_total": 40,
      "mults": [
        1
      ],
      "collect_mult": 2,
      "entry": 8
    },
    "collect": {
      "plate": "NET",
      "collector": "BRANDON",
      "name": "REEL IT IN",
      "values": [
        [
          0.547,
          3000
        ],
        [
          1.093,
          2400
        ],
        [
          1.64,
          1500
        ],
        [
          2.733,
          1000
        ],
        [
          4.372,
          500
        ],
        [
          5.465,
          350
        ],
        [
          "APPETIZER",
          220
        ],
        [
          "MAIN COURSE",
          60
        ],
        [
          "DESSERT",
          12
        ],
        [
          "CHEF'S TABLE",
          1
        ]
      ],
      "tiers": {
        "APPETIZER": 11,
        "MAIN COURSE": 27,
        "DESSERT": 109,
        "CHEF'S TABLE": 1093
      }
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO PIERS",
        "blurb": "Piers on exactly two of reels 2, 3 and 4 pay a little taste. All three still start SECOND HELPINGS.",
        "kind": "scatter_reels",
        "sym": "PIER",
        "reels": [
          1,
          2,
          3
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "BAIT DROP",
        "blurb": "A random leftover can come home after any paid spin.",
        "p": 0.08475,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "TACKLE BOX",
        "hint": "Pick a lure. One prize is yours.",
        "blurb": "A tackle pier appears now and then. Pick one lure to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "tiers": [
          [
            "Side",
            4,
            50
          ],
          [
            "Special",
            7,
            30
          ],
          [
            "Feast",
            12,
            15
          ],
          [
            "House Cake",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "TROPHY FUND",
        "blurb": "The Sunday Trophy Fund grows a little on every paid spin and can be served on any spin.",
        "start": 1,
        "grow": 0.015799,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "BAYOU WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A catch wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Cookie",
            4,
            36
          ],
          [
            "Pie",
            6,
            28
          ],
          [
            "Cobbler",
            9,
            20
          ],
          [
            "Cake",
            15,
            11
          ],
          [
            "Sundae",
            25,
            4
          ],
          [
            "Banquet",
            80,
            1
          ]
        ],
        "min": 4
      },
      "trail": {
        "name": "RIVER RUN",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A Sunday stroll can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Porch",
            "pay": 1.6
          },
          {
            "name": "Garden",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Picnic",
            "pay": 4
          },
          {
            "name": "Kitchen",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Pantry",
            "pay": 6.4
          },
          {
            "name": "Table",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Feast",
            "pay": 24
          }
        ],
        "min": 4
      },
      "scratch": {
        "name": "LUCKY LURE",
        "hint": "Scratch the card. Three of a kind wins that prize.",
        "blurb": "A recipe card can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Snack",
            4,
            45
          ],
          [
            "Side",
            8,
            35
          ],
          [
            "Main",
            15,
            15
          ],
          [
            "Feast",
            50,
            5
          ]
        ],
        "min": 4
      }
    },
    "rtp_target": 2.3259,
    "theme_from": "whats_for_dinner"
  },
  "heathers_hangout": {
    "id": "heathers_hangout",
    "name": "Heather's Hangout",
    "reels": 5,
    "rows": 3,
    "mode": "ways",
    "bets": [
      50,
      100,
      250,
      500,
      1000
    ],
    "default_bet": 100,
    "symbols": [
      "WILD",
      "BOOMBOX",
      "CASSETTE",
      "SKATES",
      "SODA",
      "A",
      "K",
      "Q",
      "J",
      "COINJAR",
      "HEATHER",
      "ARCADE"
    ],
    "paying": [
      "BOOMBOX",
      "CASSETTE",
      "SKATES",
      "SODA",
      "A",
      "K",
      "Q",
      "J"
    ],
    "wild": "WILD",
    "pays": {
      "BOOMBOX": [
        0,
        0,
        0,
        0.0434,
        0.2168,
        1.4455
      ],
      "CASSETTE": [
        0,
        0,
        0,
        0.0325,
        0.1627,
        0.9396
      ],
      "SKATES": [
        0,
        0,
        0,
        0.0216,
        0.1084,
        0.5781
      ],
      "SODA": [
        0,
        0,
        0,
        0.0163,
        0.0722,
        0.3614
      ],
      "A": [
        0,
        0,
        0,
        0.0086,
        0.0242,
        0.0731
      ],
      "K": [
        0,
        0,
        0,
        0.0086,
        0.0242,
        0.0731
      ],
      "Q": [
        0,
        0,
        0,
        0.0057,
        0.0145,
        0.047
      ],
      "J": [
        0,
        0,
        0,
        0.0057,
        0.0145,
        0.047
      ]
    },
    "weights": {
      "WILD": [
        0,
        1274,
        1274,
        1274,
        0
      ],
      "BOOMBOX": [
        1535,
        1135,
        1135,
        1135,
        1614
      ],
      "CASSETTE": [
        1842,
        1362,
        1362,
        1362,
        1937
      ],
      "SKATES": [
        2148,
        1589,
        1589,
        1589,
        2260
      ],
      "SODA": [
        2455,
        1816,
        1816,
        1816,
        2583
      ],
      "A": [
        406,
        300,
        300,
        300,
        427
      ],
      "K": [
        457,
        338,
        338,
        338,
        480
      ],
      "Q": [
        198,
        146,
        146,
        146,
        208
      ],
      "J": [
        213,
        158,
        158,
        158,
        224
      ],
      "COINJAR": [
        747,
        638,
        638,
        638,
        0
      ],
      "HEATHER": [
        0,
        0,
        0,
        0,
        266
      ],
      "ARCADE": [
        0,
        1245,
        1245,
        1245,
        0
      ]
    },
    "weights_fs": {
      "WILD": [
        0,
        588,
        588,
        588,
        0
      ],
      "BOOMBOX": [
        1502,
        1339,
        1339,
        1339,
        1621
      ],
      "CASSETTE": [
        1703,
        1517,
        1517,
        1517,
        1837
      ],
      "SKATES": [
        1903,
        1696,
        1696,
        1696,
        2053
      ],
      "SODA": [
        2103,
        1874,
        1874,
        1874,
        2269
      ],
      "A": [
        497,
        443,
        443,
        443,
        536
      ],
      "K": [
        497,
        443,
        443,
        443,
        536
      ],
      "Q": [
        174,
        155,
        155,
        155,
        188
      ],
      "J": [
        174,
        155,
        155,
        155,
        188
      ],
      "COINJAR": [
        1448,
        1318,
        1318,
        1318,
        0
      ],
      "HEATHER": [
        0,
        0,
        0,
        0,
        774
      ],
      "ARCADE": [
        0,
        474,
        474,
        474,
        0
      ]
    },
    "scatter": {
      "sym": "ARCADE",
      "reels": [
        1,
        2,
        3
      ]
    },
    "free_spins": {
      "name": "MIXTAPE MARATHON",
      "count": 10,
      "retrigger": 4,
      "max_total": 40,
      "mults": [
        1
      ],
      "collect_mult": 2,
      "entry": 8
    },
    "collect": {
      "plate": "COINJAR",
      "collector": "HEATHER",
      "name": "PRIZE COUNTER",
      "values": [
        [
          0.207,
          3000
        ],
        [
          0.413,
          2400
        ],
        [
          0.62,
          1500
        ],
        [
          1.033,
          1000
        ],
        [
          1.653,
          500
        ],
        [
          2.067,
          350
        ],
        [
          "POCKET CHANGE",
          220
        ],
        [
          "BIG JAR",
          60
        ],
        [
          "TOP SCORE",
          12
        ],
        [
          "HEATHER",
          1
        ]
      ],
      "tiers": {
        "POCKET CHANGE": 4,
        "BIG JAR": 10,
        "TOP SCORE": 41,
        "HEATHER": 413
      }
    },
    "big_win": [
      20,
      50,
      100,
      500
    ],
    "extras": {
      "near_miss": {
        "name": "TWO ARCADES",
        "blurb": "Arcades on exactly two of reels 2, 3 and 4 pay a little tip. All three still start HACIENDA PARTY.",
        "kind": "scatter_reels",
        "sym": "ARCADE",
        "reels": [
          1,
          2,
          3
        ],
        "count": 2,
        "pay": 0.2
      },
      "coin_drop": {
        "name": "QUARTER DROP",
        "blurb": "A random street tip can land after any paid spin.",
        "p": 0.07656,
        "values": [
          [
            0.1,
            55
          ],
          [
            0.2,
            28
          ],
          [
            0.4,
            14
          ],
          [
            1,
            3
          ]
        ]
      },
      "pick_bonus": {
        "name": "PRIZE BAG",
        "hint": "Pick a bag. One prize is yours.",
        "blurb": "A prize bag appears now and then. Pick one bag to take its prize. Every pick is at least 4× your bet.",
        "p": 0.04,
        "boxes": 5,
        "tiers": [
          [
            "Token",
            4,
            50
          ],
          [
            "Favor",
            7,
            30
          ],
          [
            "Present",
            12,
            15
          ],
          [
            "Heirloom",
            40,
            5
          ]
        ],
        "min": 4
      },
      "progressive": {
        "name": "HIGH SCORE",
        "blurb": "The High Score grows a little on every paid spin and can open on any spin.",
        "start": 1,
        "grow": 0.013726,
        "hit_p": 0.01
      },
      "wheel": {
        "name": "NEON WHEEL",
        "hint": "Spin the wheel. One prize is yours.",
        "blurb": "A plaza wheel can appear after any paid spin. Spin it once and keep the prize it lands on. Every spin pays at least 4× your bet.",
        "p": 0.025,
        "slices": [
          [
            "Coin",
            4,
            36
          ],
          [
            "Token",
            6,
            28
          ],
          [
            "Gift",
            9,
            20
          ],
          [
            "Jewel",
            15,
            11
          ],
          [
            "Key",
            25,
            4
          ],
          [
            "Crown",
            80,
            1
          ]
        ],
        "min": 4
      },
      "trail": {
        "name": "SKATE RINK",
        "hint": "Roll and step along the path. You keep what you land on.",
        "blurb": "A arcade walk can appear after any paid spin. Roll three times and collect the spaces you land on. The path always pays at least 4× your bet.",
        "p": 0.02,
        "die": [
          1,
          2,
          3
        ],
        "rolls": 3,
        "spaces": [
          {
            "name": "Gate",
            "pay": 1.6
          },
          {
            "name": "Courtyard",
            "pay": 2.4
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Fountain",
            "pay": 4
          },
          {
            "name": "Garden",
            "pay": 4.8
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Hall",
            "pay": 6.4
          },
          {
            "name": "Safe",
            "pay": 9.6
          },
          {
            "name": "Rest",
            "pay": 0
          },
          {
            "name": "Vault",
            "pay": 24
          }
        ],
        "min": 4
      },
      "scratch": {
        "name": "SCRATCH TICKET",
        "hint": "Scratch the letter. Three of a kind wins that prize.",
        "blurb": "A sealed letter can appear after any paid spin. Scratch all nine spots; three of a kind pays that prize. Every card pays at least 4× your bet.",
        "p": 0.021,
        "cells": 9,
        "need": 3,
        "tiers": [
          [
            "Stamp",
            4,
            45
          ],
          [
            "Seal",
            8,
            35
          ],
          [
            "Key",
            15,
            15
          ],
          [
            "Deed",
            50,
            5
          ]
        ],
        "min": 4
      }
    },
    "rtp_target": 2.2922,
    "theme_from": "cartel_boss_lady"
  }
};
export const ALL_DATA = Object.freeze(Object.assign({}, MACHINE_DATA, UNLOCK_DATA));
