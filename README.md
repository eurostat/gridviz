# Gridviz

![minified size](https://img.shields.io/github/size/eurostat/gridviz/dist/gridviz.min.js?label=minified%20size)
![npm](https://img.shields.io/npm/v/gridviz)
![license](https://img.shields.io/badge/license-EUPL-success)
[![Mentioned in Awesome Official Statistics ](https://awesome.re/mentioned-badge.svg)](http://www.awesomeofficialstatistics.org)

<p align="center" style="height: 360px;">
    <a href="https://eurostat.github.io/gridviz/examples/demos/ships.html">
        <img src="docs/img/gif/gridviz-hero.gif" width="640" alt="Compare European ship activity in 2017 and 2023, inspect a 20 km grid cell, and zoom in">
    </a>
</p>

[Gridviz](https://github.com/eurostat/gridviz/) is a JavaScript library for visualizing gridded data (or any tabular dataset with x/y coordinates for that matter) in the browser using a large variety of [cartographic styles and techniques](https://github.com/eurostat/gridviz/blob/master/docs/gallery.md). Unlike traditional raster-based web mapping tools, Gridviz renders everything client-side, on the fly.

## Styles

Browse the [examples gallery](https://eurostat.github.io/gridviz/examples/) to see the different customisable styles available for visualizing gridded data with gridviz, with live examples and their source code.

[<img src="docs/img/overviews/ov_accessibility.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#shapecolorsize-style)
[<img src="docs/img/overviews/ov_side_cat.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#side-category-style)
[<img src="docs/img/overviews/ov_age_balance.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#shapecolorsize-style)
[<img src="docs/img/overviews/ov_dark.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#square-color-webgl-style)
[<img src="docs/img/overviews/ov_kersmoo.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#kernel-smoothing)
[<img src="docs/img/overviews/ov_tanaka_dark.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#tanaka-style)
[<img src="docs/img/overviews/ov_joyplot_shade.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#joyplot-style)
[<img src="docs/img/overviews/ov_lego.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#lego-style)
[<img src="docs/img/overviews/ov_text_elevation.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#text-style)
[<img src="docs/img/overviews/ov_dotdensity.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#dot-density-style)
[<img src="docs/img/overviews/ov_circle_webgl.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#circle-color-size-webgl-style)
[<img src="docs/img/overviews/ov_joyplot.png" width="60" height="60">](https://eurostat.github.io/gridviz/docs/reference#joyplot-style)

## Live Demos

-   [**Examples gallery**](https://eurostat.github.io/gridviz/examples/) - all the examples of the repository, with thumbnails.
-   [**Europe** - 1km resolution - Census total population](https://ec.europa.eu/assets/estat/E/E4/gisco/website/grid_map/index.html)
-   [**Europe** - 1km resolution - Census population composition](https://ec.europa.eu/assets/estat/E/E4/gisco/website/census_2021_grid_map/index.html)
-   [**Europe** - 100m resolution - Accessibility to basic services](https://ec.europa.eu/assets/estat/E/E4/gisco/accessibility_maps/healthcare_education/index.html)
-   [**Europe** - 100m resolution - Relief](https://eurostat.github.io/gridviz/examples/demos/EUR_relief.html)
-   [**Germany** - 100m resolution - Zensus 2011](https://eurostat.github.io/gridviz/examples/demos/DE.html)
-   [**France** - 200m resolution - INSEE Filosofi](https://eurostat.github.io/gridviz/examples/demos/FR.html). Focus on [total population](https://eurostat.github.io/gridviz/examples/demos/FR_pop.html) and [income](https://eurostat.github.io/gridviz/examples/demos/FR_income.html).
-   [**Norway** - 250m resolution - SSB](https://eurostat.github.io/gridviz/examples/demos/NO.html)
-   [**Norway** - 20 years of population - SSB](https://eurostat.github.io/gridviz/examples/demos/NO_timeseries.html): by year, change between two years, time series, year of the maximum.
-   [**Croatia** - 1km resolution - DZS 2015 grid](https://eurostat.github.io/gridviz/examples/demos/HR.html)
-   [**Britain and Ireland** - birds - 2km resolution - Bird Atlas 2007-11](https://eurostat.github.io/gridviz/examples/demos/birds.html): abundance of eight species, by season
-   [**European seas** - ships - 1km resolution - EMODnet](https://eurostat.github.io/gridviz/examples/demos/ships.html): 13 ship types, 2017 to 2024
-   [**Belgium** population](https://eurostat.github.io/gridviz/examples/basics/mixed_resolution_BE.html), as mixed resolution layer.

## Installation

### Node.js

```Shell
npm install gridviz
```

then

```javascript
import * as gridviz from 'gridviz'
```

Or you can cherry-pick only the modules that you need, for example:

```javascript
import { Map, SquareColorWebGLStyle } from 'gridviz'
```

### Basic example

Here’s a basic example that loads a CSV file of a European population grid (10 km resolution):

```javascript
//define map with initial view
const map = new gridviz.Map(document.getElementById('map'), { x: 4500000, y: 2900000, z: 3000 })

//define dataset
const dataset = new gridviz.CSVGrid(
    map,
    'https://raw.githubusercontent.com/eurostat/gridviz/master/assets/csv/Europe/pop_2018_10km.csv',
    10000
)

//define color for each cell
const colorFunction = (cell) => {
    if (cell.population > 150000) return '#993404'
    else if (cell.population > 60000) return '#d95f0e'
    else if (cell.population > 20000) return '#fe9929'
    else if (cell.population > 6000) return '#fec44f'
    else if (cell.population > 1500) return '#fee391'
    else return '#ffffd4'
}

//define style
const style = new gridviz.ShapeColorSizeStyle({ color: colorFunction })

//add layer to map. The tooltip of a cell is written by cellInfoHTML: without it, it lists the names of the columns of the data.
map.layers = [
    new gridviz.GridLayer(dataset, [style], {
        cellInfoHTML: (c) => '<b>' + (+c.population).toLocaleString() + '</b> inhabitants (2018)',
    }),
]
```

See the **[documentation page](https://eurostat.github.io/gridviz/docs/reference)** for more information.

### standalone

```html
<script src="https://unpkg.com/gridviz/dist/gridviz.min.js"></script>
```

## Documentation

See the **[gridviz documentation page](./docs/reference.md)**.

## Grid tiling

In order to visualize large grids efficiently, you can produce tiled grids in a [tiled grid format](https://eurostat.github.io/gridviz/docs/tiledformat) with **[GridTiler](https://github.com/eurostat/gridtiler)**.

## About

|                |                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _contributors_ | [<img src="https://github.com/jgaffuri.png" height="40" />](https://github.com/jgaffuri) [<img src="https://github.com/JoeWDavies.png" height="40" />](https://github.com/JoeWDavies) |
| _version_      | See [npm](https://www.npmjs.com/package/gridviz?activeTab=versions)                                                                                                                   |
| _status_       | Since 2020                                                                                                                                                                            |
| _license_      | [EUPL 1.2](LICENSE)                                                                                                                                                                   |

### Tests

`npm test` runs the unit tests. These run in Chrome: `npm run test:browser` (hover, with real data), `npm run test:gpu` (the GPU renderer against the map's own drawing), `npm run test:csv-worker`, `npm run test:fullscreen`. Before a release, `npm run test:compat` compares every example of the gallery with the published version, at rest and after a drag, the wheel and a zoom button, and `npm run build` makes both bundles.

### Support and contribution

Feel free to [ask support](https://github.com/eurostat/gridviz/issues/new), fork the project or simply star it (it's always a pleasure).

### Copyright

The [Eurostat NUTS dataset](http://ec.europa.eu/eurostat/web/nuts/overview) is copyrighted. There are [specific provisions](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units) for the usage of this dataset which must be respected. The usage of these data is subject to their acceptance. See the [Eurostat-GISCO website](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics) for more information.

### Disclaimer

The designations employed and the presentation of material on these maps do not imply the expression of any opinion whatsoever on the part of the European Union concerning the legal status of any country, territory, city or area or of its authorities, or concerning the delimitation of its frontiers or boundaries. Kosovo*: This designation is without prejudice to positions on status, and is in line with UNSCR 1244/1999 and the ICJ Opinion on the Kosovo declaration of independence. Palestine*: This designation shall not be construed as recognition of a State of Palestine and is without prejudice to the individual positions of the Member States on this issue.
