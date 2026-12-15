# Gridviz API reference

## Table of contents

-   [Gridviz API reference](#gridviz-api-reference)
    -   [Table of contents](#table-of-contents)
    -   [Concepts](#concepts)
    -   [Defining the map](#defining-the-map)
    -   [Adding data](#adding-data)
        -   [Dataset classes](#dataset-classes)
        -   [Layers](#layers)
            -   [GridLayer](#gridlayer)
            -   [BackgroundLayer](#backgroundlayer)
            -   [BackgroundLayerImage](#backgroundlayerimage)
            -   [BackgroundLayerWMS](#backgroundlayerwms)
            -   [GeoJSONLayer](#geojsonlayer)
            -   [LabelLayer](#labellayer)
    -   [Filtering and formatting data](#filtering-and-formatting-data)
    -   [Missing values](#missing-values)
    -   [Basic styles](#basic-styles)
        -   [Shape/Color/Size Style](#shapecolorsize-style)
        -   [Square color WebGL Style](#square-color-webgl-style)
            -   [Stretching in webGL styles](#stretching-in-webgl-styles)
        -   [Square color category WebGL style](#square-color-category-webgl-style)
        -   [Circle color size WebGL style](#circle-color-size-webgl-style)
        -   [Composition style](#composition-style)
        -   [Segment style](#segment-style)
        -   [Stroke style](#stroke-style)
    -   [Advanced styles](#advanced-styles)
        -   [Dot density style](#dot-density-style)
        -   [Pillars style](#pillars-style)
        -   [Ternary style](#ternary-style)
        -   [Text style](#text-style)
        -   [Image style](#image-style)
        -   [Time series style](#time-series-style)
    -   [Side styles](#side-styles)
        -   [Side style](#side-style)
        -   [Side category style](#side-category-style)
        -   [Contour style](#contour-style)
        -   [Isometric fence style](#isometric-fence-style)
        -   [Shading style](#shading-style)
    -   [Esthetic styles](#esthetic-styles)
        -   [JoyPlot Style](#joyplot-style)
        -   [Mosaic style](#mosaic-style)
        -   [Ninja star style](#ninja-star-style)
        -   [Tanaka style](#tanaka-style)
        -   [Lego style](#lego-style)
        -   [Lego category style](#lego-category-style)
        -   [Shading ray casting style](#shading-ray-casting-style)
    -   [Kernel smoothing](#kernel-smoothing)
    -   [Interpolation](#interpolation)
        -   [Random walk interpolation, for categories](#random-walk-interpolation-for-categories)
    -   [Custom styles](#custom-styles)
    -   [Background layer](#background-layer)
    -   [Foreground information](#foreground-information)
    -   [Transparency](#transparency)
    -   [Tooltip](#tooltip)
    -   [Buttons](#buttons)
    -   [View scale](#view-scale)
        -   [View scale functions](#view-scale-functions)
        -   [Classifiers](#classifiers)
        -   [One view scale for the color and the size](#one-view-scale-for-the-color-and-the-size)
    -   [Stretching](#stretching)
    -   [Legends](#legends)
        -   [Legend options for hosts](#legend-options-for-hosts)
        -   [Styling legends from a stylesheet](#styling-legends-from-a-stylesheet)
        -   [Styling the rest of the map from a stylesheet](#styling-the-rest-of-the-map-from-a-stylesheet)
        -   [Interactive legends](#interactive-legends)
        -   [Options common to all the legends](#options-common-to-all-the-legends)
        -   [ColorLegend](#colorlegend)
        -   [ColorDiscreteLegend](#colordiscretelegend)
        -   [ColorCategoryLegend](#colorcategorylegend)
        -   [OrientationLegend](#orientationlegend)
        -   [SizeLegend](#sizelegend)
        -   [TernaryLegend](#ternarylegend)
        -   [VennLegend](#vennlegend)
    -   [Leaflet](#leaflet)
    -   [A map inside another map](#a-map-inside-another-map)
    -   [Limit panning and zooming](#limit-panning-and-zooming)
    -   [Mixed resolution grids](#mixed-resolution-grids)
    -   [Alright?](#alright)

Anything unclear or missing? Feel free to [ask](https://github.com/eurostat/gridviz/issues/new) !

## Concepts

Here are few concepts on Gridviz to be aware of:

1. A gridviz map is composed of a stack of layers. Layers may have different types (background image, boundaries, labels, etc.). The main layer type is **GridLayer**, for gridded data. Background layers are usually drawn below, usually a single one. Boundaries and label layers should also be drawn as foreground, on top of grid layers.

2. Gridded datasets are defined independantly from their grid layer. Each gridded dataset may thus be reused by several layers: It is loaded and stored once, and reused several times. This reuse allows saving memory space and loading time.

3. A gridded dataset may be multi-resolution. Gridviz then takes care of selecting the most suitable resolution according to the visualisation zoom level (and a predefined _minPixelsPerCell_ parameter). This ensures only the relevant data for the visualisation view and zoom level is loaded and displayed.

4. GridViz supports data tiling, and also [Parquet format](https://parquet.apache.org/).

5. A grid layer draws a single gridded dataset using one or several styles. It is thus possible to combine styles and draw them on top of each other to show different aspects of the data.

6. A style specifies how to draw the cells within the view. The style is not defined at cell level only - it allows defining more advanced styling techniques using cell sets, based on the relations of each cell with its neigbours.

7. Gridviz comes with a library of [predefined styles](#basic-styles). These styles are customisable. Users are also offered a full flexibility to [define their own style](#custom-styles) and show their cells the way they need. Predefined style may be seen only as examples and inspiration sources.

8. Predefined styles parameters are usually not static values, but **functions** of usually four parameters: The _cell_ to be drawn, its _resolution_, the _zoom_ level, and a _viewscale_ object. Styling parameters (such as colors, size, etc.) may thus be computed depending on each cell, its resolution, and the zoom level. Size parameters are usually specified in the unit of measurement of the grid coordinate reference system, usually ground meters. They may also be specified in screen pixels. These functions allow adapting the cartographic styles (colors, dimensions, etc.) to the cell values, their size and the zoom level.

9. For some predefined style parameters, _viewscale_ parameter allows defining styling parameters based on the cells within the map view only. This parameter is an object computed only once from the cells within the view. It may be used for example to compute the minimum and maximum values of these cells and adapt a color scale to this for a better contrast. It should generally be used to compute scales that are view dependant - hence the name _viewscale_. See [this section](#view-scale) for some examples.

10. Gridviz zoom level, usually noted **z**, is defined in **ground UoM per pixel**. The ground UoM is usually meter. **z** value can be used directly to transorm distances from ground distance to map screen distance, in pixels, as a division. **resolution** parameter is the cell size, in ground UoM. Its size in map screen pixel is thus 'resolution / z'.

11. A grid layer shows gridded data in the grid coordinate reference system. Several gridded datasets may be overlayed, as soon as they are defined in the same coordinate reference system. Other layers (background, labels, etc.) must be defined also in the grid coordinate reference system.

## Defining the map

When building a gridviz map, in addition to the container element you can also specify an options object with the properties outlined in the table below.

For example:

```javascript
new gridviz.Map(document.getElementById('map'), {
    x: 4500000,
    y: 2900000,
    z: 1000,
    legendContainer: document.getElementById('myLegendDiv'), // if you want your legend in an external container
    selectionRectangleColor: 'red', // cell hover
    selectionRectangleWidthPix: (resolution, z) => 1,
    backgroundColor: 'white',
    tooltip: {
        // the default values, which are those of the tooltips of the statistical atlas
        maxWidth: '20em',
        fontSize: '1rem',
        color: '#171a22',
        lineHeight: '1.5',
        background: 'white',
        padding: '4px',
        border: '1px solid #d5d5d5',
        'border-radius': '6px',
        'box-shadow': '0px 4px 6px rgba(0, 0, 0, 0.1), 0px 1px 3px rgba(0, 0, 0, 0.08)',
        'font-family': "'Helvetica Neue', Arial, Helvetica, sans-serif",
        transitionDuration: 100,
        xOffset: 30,
        yOffset: 20,
        yMouseOffset: 0,
        xMouseOffset: 0,
        parentElement: document.getElementById('map'),
    },
    onZoomStartFun: (event) => {
        console.log('pan/zoom start', event)
    },
    onZoomFun: (event) => {
        console.log('zoom', event)
    },
    onZoomEndFun: (event) => {
        console.log('pan/zoom end', event)
    },
})
```

| Property                                   | Type                     | Default                   | Description                                                                                                                                                                                                             |
| ------------------------------------------ | ------------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _opts_.**x**, _opts_.**y**, _opts_.**z**   | number                   | -                         | The initial view: the position of the center of the map, in the coordinate system of the grids, and the zoom level, in ground units per pixel (see [concepts](#concepts)). Also set with _map.setView(x, y, z)_.        |
| _opts_.**layers**                          | Layer[]                  | `[]`                      | The layers of the map, from the bottom to the top. Also set with _map.layers_.                                                                                                                                          |
| _opts_.**legendContainer**                 | HTMLElement              | a new element in the map  | The element in which the legends are put. By default the map makes one. See [legend options for hosts](#legend-options-for-hosts).                                                                                      |
| _opts_.**onLegendUpdate**                  | `function(HTMLElement)`  | undefined                 | Called with the legend container each time the map has drawn and its legends are in the container, to adjust them.                                                                                                      |
| _opts_.**selectionRectangleColor**         | string                   | `'#FF6347'`               | The colour of the outline when a cell is highlighted.                                                                                                                                                                   |
| _opts_.**selectionRectangleWidthPix**      | Function                 | `(r,z) => 4`              | A function specifying the thickness in pixels of the outline when a cell is highlighted. The function parameter _r_ is the cell resolution. _z_ is the zoom level.                                                      |
| _opts_.**transparentBackground**           | boolean                  | false                     | Whether the background is left transparent (_context.clearRect_) instead of being filled with _backgroundColor_ (_context.fillRect_). For a map over another map.                                                       |
| _opts_.**backgroundColor**                 | string                   | `'white'`                 | The background color of the canvas when _transparentBackground_ is false.                                                                                                                                               |
| _opts_.**defaultGlobalCompositeOperation** | string                   | the one of the canvas     | The blend operation of the layers and styles which do not set their own (see [transparency](#transparency)).                                                                                                            |
| _opts_.**disableZoom**                     | boolean                  | false                     | Disables d3 pan and zoom when set to true.                                                                                                                                                                              |
| _opts_.**redrawDuringMovement**           | boolean                  | false                     | Redraw during gestures, at most about every 120 ms, so newly exposed grid tiles can load and appear before the gesture ends. Can cost more drawing time.                                                               |
| _opts_.**touchInertia**                   | boolean                  | false                     | A one-finger flick continues briefly after release, within the position limits. Disabled when the user requests reduced motion.                                                                                        |
| _opts_.**keyboardNavigation**             | boolean                  | false                     | Makes the map canvas focusable: arrow keys pan, and plus and minus zoom. Disabled with `disableZoom`.                                                                                                                     |
| _opts_.**onGridLoad**                     | Function                 | undefined                 | Receives grid request start and end events; see [grid loading events](#grid-loading-events). Does not add an indicator.                                                                                                |
| _opts_.**zoomExtent**                      | [number, number]         | `[0, Infinity]`           | The smallest and the largest zoom level the user can reach (see [limits](#limit-panning-and-zooming)).                                                                                                                  |
| _opts_.**centerExtent**                    | [xMin, yMin, xMax, yMax] | none                      | The limits of the position of the center of the map (see [limits](#limit-panning-and-zooming)).                                                                                                                         |
| _opts_.**viewExtent**                      | [xMin, yMin, xMax, yMax] | none                      | The limits of what can be seen: the borders of the view stay inside (see [limits](#limit-panning-and-zooming)).                                                                                                         |
| _opts_.**onZoomStartFun**                  | Function                 | null                      | Event handler for when a pan/zoom event is initiated.                                                                                                                                                                   |
| _opts_.**onZoomFun**                       | Function                 | null                      | Event handler for when a pan/zoom event is occurring.                                                                                                                                                                   |
| _opts_.**onZoomEndFun**                    | Function                 | null                      | Event handler for when a pan/zoom event has finished.                                                                                                                                                                   |
| _opts_.**tooltip**                         | Object                   | undefined                 | See [tooltip](#tooltip)                                                                                                                                                                                                 |
| _opts_.**digForTooltip**                   | boolean                  | false                     | When true, the tooltip is the one of the first layer from the top where a cell is found under the pointer. Otherwise it is the one of the first layer from the top with a `cellInfoHTML`, even if it has no cell there. |
| _opts_.**asyncRedraw**                     | boolean                  | true                      | When true, _redraw()_ draws once, at the next animation frame, however many times it is called before then. Set it to false for _redraw()_ to draw at once.                                                             |
| _opts_.**w**, _opts_.**h**                 | number                   | the size of the container | The size of the canvas, in pixels.                                                                                                                                                                                      |

The map is redrawn with _map.redraw()_. By default it draws once at the next animation frame, however many times it is called before then; with _asyncRedraw_ set to false it draws at once. _map.redrawNow()_ draws at once in either case, and is the one to use before reading the canvas (to export an image, for example). _map.destroy()_ removes the map's event listeners and stops observing its container.

## Adding data

A gridviz dataset defines how to retrieve gridded data, as a list of grid cells. A grid cell is stored as a javascript object having a **x** and **y** property, which is usually the coordinates of the grid cell lower left corner in the grid coordinate reference system. The **x** and **y** values are usually multiples of the grid resolution value.

Gridviz proposed several types of datasets: Javascript, CSV, [Parquet](https://parquet.apache.org/).

-   See [this example for raw javascript data](https://eurostat.github.io/gridviz/examples/basics/basic_JS.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/basic_JS.html)).
-   See [this example for CSV data](https://eurostat.github.io/gridviz/examples/basics/basic_CSV.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/basic_CSV.html)).

These datasets may be bundled into **multi-resolution datasets**, to be used for multi-scale maps:

-   See [this example for multiscale CSV data](https://eurostat.github.io/gridviz/examples/basics/basic_multiscale_CSV.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/basic_multiscale_CSV.html)).

Gridviz can also show tiled data. This ensures only the data within the viewshed are loaded and displayed. These tiled data should follow the [tiled grid format](tiledformat.md).

-   See [this example for tiled CSV data](https://eurostat.github.io/gridviz/examples/basics/basic_tiled_CSV.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/basic_tiled_CSV.html)).
-   See [this example for both tiled and multiscale CSV data](https://eurostat.github.io/gridviz/examples/basics/basic_multiscale_tiled_CSV.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/basic_multiscale_tiled_CSV.html)).

For [Parquet](https://parquet.apache.org/) data support, see the [gridviz-parquet extension](https://github.com/eurostat/gridviz-parquet/).

For better efficiency, it is recommended to use multi-resolution tiled parquet data.

### Dataset classes

| Class                    | Constructor                                                       | Data                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JSGrid`                 | `new gridviz.JSGrid(resolution, cells, opts)`                     | The cells, as an array of JavaScript objects with a `x` and a `y` property. Option: `mixedResolution`.                                                      |
| `CSVGrid`                | `new gridviz.CSVGrid(map, url, resolution, opts)`                 | A CSV file with a `x` and a `y` column, and the values of the cells. Options: `preprocess`, `delimiter`.                                                    |
| `TiledGrid`              | `new gridviz.TiledGrid(map, url, opts)`                           | A folder of CSV tiles, in the [tiled grid format](tiledformat.md). Options: `preprocess`, `onlyDrawWhenAllTilesReady`.                                      |
| `MultiResolutionDataset` | `new gridviz.MultiResolutionDataset(resolutions, datasets, opts)` | Several datasets, one for each resolution: `datasets` is an array of datasets, or a function which makes the dataset of a resolution. Options: `preprocess`, `maxCells`. |

```javascript
const dataset = new gridviz.MultiResolutionDataset(
    [1000, 2000, 5000],
    (resolution) => new gridviz.CSVGrid(map, resolution + 'm.csv', resolution),
    {
        preprocess: (cell) => {
            cell.population = +cell.population // the values of a CSV file are text
            if (cell.population == 0) return false // a cell for which it returns false is not kept
        },
    }
)
```

-   The `x` and `y` of a cell are in the coordinate system of the map, and the resolution is a distance in its unit.
-   `mixedResolution` is a function of a cell which returns its own resolution, for a grid whose cells do not all have the same size (see [mixed resolution grids](#mixed-resolution-grids)). It is an option of every dataset class.
-   `preprocess` is called once for each cell, when it is loaded. It can change the cell (to convert or compute values), and it removes the cell by returning `false`.
-   A layer with a multi-resolution dataset shows the finest resolution whose cells are at least `minPixelsPerCell` pixels wide at the current zoom (see [GridLayer](#gridlayer)).
-   The zoom alone does not say how much a view will load: a fine resolution on a large view can ask for more tiles than a browser tab can hold. The option `maxCells` of `MultiResolutionDataset` limits this: when the tiles of the view could hold more cells than `maxCells`, the next coarser resolution within the limit is shown. It is a number, or a function of the resolution. It is counted before anything is downloaded, as if the tiles were full, so a grid with empty parts holds far fewer cells than the limit (about 6% in one case over sea): choose it from what your styles can draw. Datasets which are not tiled are not limited, and there is no limit by default. `getRequestedDataset(z, minPixelsPerCell)` gives the dataset the zoom asks for without the limit, to tell the reader that a finer resolution is there.
-   With the option `worker: true`, `TiledGrid` fetches and parses its CSV tiles in a web worker, so that a map being panned does not stand still while a tile is read. The cells are the same as without it. It falls back on the main thread where workers cannot run. Its requests do not go through a wrapper of `window.fetch`: `TiledGrid.onTileRequest = (dataset, xT, yT) => done` tells of them, and `done` (optional) is called when the tile has come in.
-   A tile which could not be loaded is not asked for again at each redraw: never when it does not exist (404), and again after `TiledGrid.retryFailedAfterMs` milliseconds (30000 by default) for any other failure. With `onlyDrawWhenAllTilesReady: true`, the map is drawn only when all the tiles of the view are there.

### Grid loading events

Set `onGridLoad` on a map, in its options or afterwards, to receive events for `TiledGrid` metadata and tiles and `CSVGrid` files. It works with and without the tile worker. Gridviz adds no loading indicator; the host can use the events to make its own.

```javascript
const map = new gridviz.Map(container, {
    onGridLoad: ({ phase, request, outcome, pendingCount }) => {
        console.log(phase, request.kind, outcome, pendingCount)
    },
})
```

Each event has `phase` (`'start'` or `'end'`), the same `request` object at both ends, `map`, and `pendingCount` captured when the event occurred. A request has `dataset`, `kind` (`'info'`, `'tile'` or `'csv'`) and `url`; a tile also has `tile: {x, y}`, its geographic `extent`, and `worker`, indicating that worker loading was enabled (it can still fall back to the main thread). An end event has `outcome`: `'loaded'`, `'missing'` (a tile answered 404 or 410), `'cancelled'` or `'error'`, and `error` when applicable. Some servers do not expose HTTP status through CORS, so a missing tile can instead report an error.

Events go to the map passed to the dataset's constructor and are delivered in microtasks. Requests already started still report their end after the map is destroyed; new requests are not tracked on a destroyed map. A shared dataset does not report to other maps. `map.getGridLoading()` gives the current in-flight requests; neither it nor `pendingCount` is limited to the visible area. A host can compare a tile's extent and dataset with the current view and layers, and update that decision on zoom/pan too. A request can end before the corresponding redraw is displayed. Cached data produce no new request events; labels, GeoJSON and background imagery are not included. `TiledGrid.onTileRequest` still works as before.

Dataset extensions can participate by calling `const finish = map.beginGridLoad(request)` before starting a request, then `finish(outcome, error)` when it ends. `finish` is safe to call more than once. Extensions that also support older gridviz versions should check that `beginGridLoad` exists. The [gridviz-parquet extension](https://github.com/eurostat/gridviz-parquet/) can report its tiled requests this way.
-   Parquet tiles are supported by the [gridviz-parquet extension](https://github.com/eurostat/gridviz-parquet/), with `TiledParquetGrid`.

### Layers

There are a few different types of layers that can be added to a gridviz map. Once you have constructed them, simply add them to the map like so:

```javascript
map.layers = [yourLayer] // they will be drawn in order
```

All the layers (and all the styles) have the options `visible` (a boolean or a `function(z)`), `alpha` and `blendOperation` (functions of the zoom level, see [transparency](#transparency)), and `filterColor` (a `function(z)` which returns a CSS color put over everything drawn so far, once the layer is drawn: to fade a background for example; `filterBlendOperation` is its blend operation).

#### GridLayer

```javascript
new gridviz.GridLayer(dataset, [style], {
    minPixelsPerCell: 12, //optional
})
```

| Option             | Type                                | Default                         | Description                                                                                                                                                  |
| ------------------ | ----------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hoverReach` | function(resolution, z):number | *undefined* | For cells drawn bigger than they are, such as points on a fine grid: how near to the middle of a cell, in geographic units, the mouse counts as over it. The nearest cell within that distance is the one hovered. By default, the cell under the mouse. |
| `minPixelsPerCell` | number                              | `3`                             | With a multi-resolution dataset, the smallest size on the screen, in pixels, of the cells of the resolution shown. A higher value draws fewer, bigger cells. |
| `cellInfoHTML`     | `function(cell):string` or `'none'` | the list of the cell properties | The text of the [tooltip](#tooltip) of a cell, as HTML. `'none'` for no tooltip.                                                                             |
| `visible`          | boolean or `function(z)`            | `true`                          | Whether the layer is drawn, according to the zoom level.                                                                                                     |
| `alpha`            | `function(z)`                       | opaque                          | The opacity of the layer.                                                                                                                                    |
| `blendOperation`   | `function(z)`                       | `'source-over'`                 | How the layer is blended with the layers below it. See [transparency](#transparency).                                                                        |

#### BackgroundLayer

```javascript
const backgroundLayer = new gridviz.BackgroundLayer({
    url: 'https://raw.githubusercontent.com/jgaffuri/mbxyz/main/pub/elevation_shading/',
    resolutions: Array.from({ length: 9 }, (_, i) => 28.00132289714475 * Math.pow(2, 10 - i)),
    origin: [0, 6000000],
    filterColor: (z) => '#ffffff77',
})
```

A background of tiles in the "slippy map" scheme: `x`, `y` and the zoom level of a tile are put in its URL.

| Option                  | Type                       | Default           | Description                                                                                                                   |
| ----------------------- | -------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `url`                   | string                     | -                 | The base URL of the tiles: a tile is at `url + z + '/' + x + '/' + y + '.png'`.                                               |
| `urlFun`                | `function(x, y, z):string` | the pattern above | The URL of a tile, for a server which does not follow it.                                                                     |
| `resolutions`           | number[]                   | -                 | The ground resolution of each zoom level, from the most zoomed out to the most zoomed in. Usually divided by 2 at each level. |
| `origin`                | [number, number]           | `[0, 0]`          | The geographical position of the top left corner of the tile grid.                                                            |
| `nbPix`                 | number                     | `256`             | The size of a tile, in pixels.                                                                                                |
| `z0`                    | number                     | `0`               | The code of the most zoomed out level, when it is not 0.                                                                      |
| `pixelationCoefficient` | number                     | `1`               | Chooses the zoom level to show. Reduce it if the background is too pixelated, increase it if too many images are downloaded.  |

#### BackgroundLayerImage

```javascript
const backgroundLayer = new gridviz.BackgroundLayerImage({
    //the image URL
    url: 'https://raw.githubusercontent.com/jgaffuri/mbxyz/main/pub/img/reunion_relief_100k.png',

    //the georeferencing information:
    // - geo coordinates of the top left corner
    // - the image width and heigth in geo unit (meters). It is the image width/heigth in pixel multiplied by the resolution (meters/pixel)
    xMin: 314686,
    yMax: 7691260,
    width: 64590.2,
    height: 57178.2,
})
```

#### BackgroundLayerWMS

```javascript
const backgroundLayer = new gridviz.BackgroundLayerWMS({
    url: 'yourWMSserver?&service=WMS&request=GetMap&layers=yourLayers&styles=&format=image%2Fjpeg',
})
```

#### GeoJSONLayer

```javascript
const geojsonLayer = new gridviz.GeoJSONLayer({
    url: 'https://raw.githubusercontent.com/eurostat/gridviz/master/examples/basics/geojson_test.json',
    shape: (f, z) => (f.properties.name == 'Fox' ? 'circle' : 'square'),
    size: (f, z) => Math.max(15, 10 / z),
    strokeStyle: (f, z) => 'black',
    lineWidth: (f, z) => Math.max(3, 30 / z),
    fillStyle: (f, z) => 'red',
})
```

| Option                     | Type                            | Default           | Description                                                                                   |
| -------------------------- | ------------------------------- | ----------------- | --------------------------------------------------------------------------------------------- |
| `url`                      | string                          | -                 | The URL of the GeoJSON file.                                                                  |
| `preprocess`               | `function(feature):boolean`     | none              | Called once for each feature when loaded. A feature for which it returns `false` is not kept. |
| `shape`                    | `function(feature, z):string`   | `'circle'`        | The shape of a point: `'circle'`, `'square'` or `'none'`.                                     |
| `size`                     | `function(feature, z):number`   | `10`              | The size of a point, in pixels.                                                               |
| `strokeStyle` (or `color`) | `function(feature, z):string`   | `'gray'`          | The color of the lines and of the outline of the points.                                      |
| `lineWidth` (or `width`)   | `function(feature, z):number`   | `2`               | The width of the lines and of the outline of the points, in pixels.                           |
| `lineDash`                 | `function(feature, z):number[]` | none (plain line) | The dash pattern of the lines, as for the canvas `setLineDash`: `[5, 3]` for example.         |
| `fillStyle`                | `function(feature, z):string`   | `'black'`         | The fill color of the points.                                                                 |

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/geojson.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/geojson.html)).
-   See [this other example for points only](https://eurostat.github.io/gridviz/examples/basics/points.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/points.html)).
-   See [this other example for lines only](https://eurostat.github.io/gridviz/examples/basics/boundaries.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/boundaries.html)).

#### LabelLayer

```javascript
const labelLayer = new gridviz.LabelLayer({
    url: 'https://raw.githubusercontent.com/eurostat/euronym/main/pub/v3/UTF_LATIN/50/EUR.csv', //The URL of the label data, as CSV file.
    preprocess: (label) => {
        //project from geo coordinates to ETRS89-LAEA
        const p = proj([label.lon, label.lat])
        label.x = p[0]
        label.y = p[1]
        delete label.lon
        delete label.lat
    },
    style: (label, zoom) => {
        if (label.rs < 0.9 * zoom) return
        if (label.r1 < 0.9 * zoom) return '1em Arial'
        return '1.5em Arial'
    },
    haloColor: () => 'white',
    textAlign: 'center', //Where the text is drawn from the label position: 'start' (default), 'end', 'left', 'right' or 'center'.
})
```

| Option       | Type                        | Default                  | Description                                                                                 |
| ------------ | --------------------------- | ------------------------ | ------------------------------------------------------------------------------------------- |
| `url`        | string                      | -                        | The URL of the CSV file of the labels.                                                      |
| `preprocess` | `function(label)`           | none                     | Called once for each label, to give it its `x` and `y` in the coordinate system of the map. |
| `style`      | `function(label, z):string` | `'1.2em Arial'`          | The CSS font of the label. A label for which it returns nothing is not drawn.               |
| `color`      | `function(label, z):string` | black, white with `dark` | The color of the text.                                                                      |
| `dark`       | boolean                     | `false`                  | For a dark map: white text with a black halo, unless `color` and `haloColor` are given.     |
| `haloColor`  | `function(label, z):string` | white, black with `dark` | The color of the halo around the text.                                                      |
| `haloWidth`  | `function(label, z):number` | `2.5`                    | The width of the halo, in pixels.                                                           |
| `backgroundColor` | `function(label, z):string` | none | Optional rounded background behind the text, with 3 pixels of padding. Return a falsy value to omit it. Set `haloWidth: () => 0` to remove the halo. |
| `textAlign`  | string                      | `'start'`                | Where the text is drawn from the position of the label.                                     |
| `offsetPix`  | [number, number]            | `[5, 5]`                 | The offset of the text from the position of the label, in pixels.                           |

## Filtering and formatting data

The gridded data may be pre-processed after loading, and filtered:

-   See [this example for basic pre-processing](https://eurostat.github.io/gridviz/examples/basics/preprocess.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/preprocess.html)).
-   See [this example for basic filtering/selection](https://eurostat.github.io/gridviz/examples/basics/select.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/select.html)).
-   See [this example for basic filtering/selection at style level](https://eurostat.github.io/gridviz/examples/basics/select_style.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/select_style.html)).

## Missing values

Official statistics often have missing values, or values of a lesser quality (estimated, imputed, or modified for statistical secrecy). They should not be mixed up with the real values on the map, and they should not get a color of the color scale. The way to do it is to give them a color of their own, outside of the scale, and to show it in the legend.

-   **Test them before converting.** The values of a CSV file are text. `+''` is `0`, which is a value, and `+':'` is `NaN`: test the text first (`c.value === ''`, `c.flag === 'e'`, `isNaN(+c.value)`...), in the `preprocess` function of the dataset for example, to give the cell a clear marker (`c.value = undefined`, or a `c.missing` property). Do not let a missing value be drawn as a zero.
-   **With the styles of canvas** (such as `ShapeColorSizeStyle`), the color function returns the color of the missing values: `color: (c) => (c.missing ? '#8f9ba8' : ramp(c.value))`.
-   **With the styles of webGL** (such as `SquareColorWebGLStyle`), a cell for which `tFun` returns `undefined` is not drawn. Draw the missing values with a second style of the layer, which selects them with its `filter` option.
-   **In the legend**, add an entry for the color of the missing values, with a `ColorCategoryLegend` of one entry next to the color legend of the scale (`style.legends = [colorLegend, missingLegend]`).

```javascript
const valueStyle = new gridviz.SquareColorWebGLStyle({
    tFun: (c) => (c.share === undefined ? undefined : c.share / 0.3), // not drawn when undefined
    color: (t) => d3.interpolateYlOrRd(t),
})
const missingStyle = new gridviz.ShapeColorSizeStyle({
    color: () => '#8f9ba8',
    filter: (c) => c.share === undefined, // only the cells without value
})
missingStyle.legends = [new gridviz.ColorCategoryLegend({ colorLabel: [['#8f9ba8', 'No value']], shape: 'square' })]
```

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/missing_values.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/missing_values.html)): the share of households under the poverty line in France, where the imputed values of the statistical secrecy have their own color and legend entry.

## Basic styles

All the styles are classes of the `gridviz` module, which are given to a [GridLayer](#gridlayer) as a list. Each one of the sections below tells the class of its style, and the options it reads. The options which all the styles share are:

| Option                                | Type                            | Default         | Description                                                                                                                                                                                        |
| ------------------------------------- | ------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visible`                             | boolean or `function(z)`        | `true`          | Whether the style is drawn, according to the zoom level `z`.                                                                                                                                       |
| `alpha`                               | `function(z)`                   | opaque          | The opacity of the style.                                                                                                                                                                          |
| `blendOperation`                      | `function(z)`                   | `'source-over'` | How the style is blended with what is below: any [canvas composite operation](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation), such as `'multiply'`. |
| `filter`                              | `function(cell):boolean`        | all the cells   | The cells for which it returns false are not drawn.                                                                                                                                                |
| `offset`                              | `function(cell, resolution, z)` | no offset       | Moves the symbols, in geographical unit: returns `{dx, dy}`.                                                                                                                                       |
| `viewScale`                           | function                        | -               | A scale computed from the cells in the view, given to the other functions of the style. See [view scale](#view-scale).                                                                             |
| `filterColor`, `filterBlendOperation` | `function(z)`                   | -               | A color drawn over the style (with this blend operation), for example to fade it.                                                                                                                  |

The legends of a style are set after its creation: `style.legends = [legend1, legend2]`. See [legends](#legends).

### Shape/Color/Size Style

[![shape color size style](img/styles/shapesizecolor_sc.png)](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_size_color.html)
[![shape color size style](img/styles/shapesizecolor_s.png)](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_size.html)
[![shape color size style](img/styles/shapesizecolor_random.png)](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_random.html)
[![shape color size style](img/styles/shapesizecolor_sc_donut.png)](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_size_color.html)

This style is a generic style which allows to define the **shape**, **color** and **size** of each grid cell, independantly according to 3 different variables. Three shapes are currently available: square, circle, triangle (up, down, left or right) and donut (a disk with a hole of changing size). To show grid cells as small squares with only changing color, one of the styles based on web GL [here](#square-color-webgl-style) or [here](#square-color-category-webgl-style) should rather be used, for efficiency reasons. Likewise, to show many circles, the [circle style based on web GL](#circle-color-size-webgl-style) is much faster.

-   See [this example with changing size](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_size.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/shapecolorsize_size.html)).
-   See [this example with changing size and color](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_size_color.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/shapecolorsize_size_color.html)).
-   See [this example with random shape, color and size](https://eurostat.github.io/gridviz/examples/styles/shapecolorsize_random.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/shapecolorsize_random.html)).

Class: `gridviz.ShapeColorSizeStyle`. Options, plus the options common to all the styles:

| Option           | Type                                                 | Default                    | Description                                                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `color`          | string or `function(cell, resolution, z, viewScale)` | `'#EA6BAC'`                | The color of the cell: any CSS color. A cell without color (or `'none'`) is not drawn.                                                                                                                            |
| `size`           | number or `function(cell, resolution, z, viewScale)` | the resolution of the grid | The size of the symbol, in geographical unit (not in pixels). A cell without size (0) is not drawn.                                                                                                               |
| `shape`          | string or `function(cell, resolution, z, viewScale)` | `'square'`                 | One of `'square'`, `'circle'`, `'diamond'`, `'donut'`, `'triangle_up'`, `'triangle_down'`, `'triangle_left'`, `'triangle_right'`, `'none'`.                                                                       |
| `donutOuterSize` | number or `function(cell, resolution, z, viewScale)` | the resolution of the grid | For the `'donut'` shape, its outer diameter, in geographical unit. The `size` of a donut is then the part of this diameter it fills: a full disk when it equals the outer diameter, a thin ring when it is small. |

A donut with a smaller outer diameter can be a ring around another symbol: a pie chart of a [composition style](#composition-style), a circle, etc. Draw the two with two styles of the same layer, and choose their sizes so that they fit: the hole of a donut of outer diameter _D_ and size _s_ has a diameter of _D - s_.

-   See [this example of a pie chart with a donut ring](https://eurostat.github.io/gridviz/examples/styles/donut_pie.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/donut_pie.html)): the ring shows a second variable with its color.

### Square color WebGL Style

[![square color webgl style](img/styles/squarecolorwgl_pop.png)](https://eurostat.github.io/gridviz/examples/styles/squarecolorwgl.html)
[![square color webgl style](img/styles/squarecolorwgl_dark.png)](https://eurostat.github.io/gridviz/examples/styles/squarecolorwgl_dark.html)

Class: `gridviz.SquareColorWebGLStyle`. Options, plus the options common to all the styles:

| Option       | Type                                       | Default                       | Description                                                                                                                                                                                                                                                 |
| ------------ | ------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tFun`       | `function(cell, resolution, z, viewScale)` | -                             | The position of the cell on the color ramp: a number between 0 (first color) and 1 (last color). Values out of this range are brought back to it. A cell for which it returns `undefined` or `null` is not drawn.                                           |
| `color`      | `function(t)`                              | -                             | The color ramp: a function from a number between 0 and 1 to a color, such as a [d3 interpolator](https://d3js.org/d3-scale-chromatic) (`d3.interpolateYlOrRd`). It is sampled at 0, 0.2, 0.4, 0.6, 0.8 and 1, and the GPU interpolates between the samples. |
| `colors`     | array of colors                            | a blue-green-yellow-red ramp  | The colors of the ramp, evenly spread on [0,1], when `color` is not given. One color or more: the GPU interpolates linearly between them.                                                                                                                   |
| `stretching` | `{ fun, alpha }`                           | none                          | A stretching of `t`, computed by the GPU. See [below](#stretching-in-webgl-styles).                                                                                                                                                                         |
| `opacity`    | `function(resolution, z)`                  | -                             | The opacity of the cells, between 0 and 1. When it is defined, the opacity of the colors of the ramp is ignored.                                                                                                                                            |
| `size`       | `function(resolution, z)`                  | the resolution plus 0.2 pixel | The size of the squares, in geographical unit. All the squares have the same size. By default, they are a little larger than the cells to avoid thin gaps between them.                                                                                     |

This style displays each cell as a square, with a changing color. This style uses webGL and should thus be used to display grid cells at detailed resolutions. The colors are computed by the GPU, from `t`: the style is fast, and a bit less flexible than a style with a color function, which can return any color for any cell.

A few things to know:

-   The squares are drawn as points while they are small, and as triangles from 24 pixels: a point has a limit of size, which depends on the GPU, and it is not drawn when its center is out of the view, which left gaps in the grid when zoomed in (#86). It makes no difference for the map. The positions of the squares are sent to the GPU relative to the center of the view, because the GPU computes with 32 bits floats: with geographical coordinates, the squares would be misplaced by tens of pixels when zoomed in.
-   The styles of this kind on a page share one webGL context, which is copied on the map for each style.
-   The `tFun` function and the `stretching` apply to `t`, not to the values: compute `t` from the value (for example with a `viewScale` which gives the minimum and maximum of the cells in the view), then let `stretching` change its distribution.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/squarecolorwgl.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/squarecolorwgl.html)).
-   See [this example with dark style](https://eurostat.github.io/gridviz/examples/styles/squarecolorwgl_dark.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/squarecolorwgl_dark.html)).

#### Stretching in webGL styles

Without stretching, the color ramp is spread linearly on `t`: when a few cells have very high values, most of the cells get the first colors of the ramp. The `stretching` option changes this distribution, with the same functions as the [stretching functions](#stretching) of the other styles, computed by the GPU: `stretching: { fun: 'log', alpha: -7 }`.

| `fun`         | Same as                                      | `alpha`                                                                                                                                                     |
| ------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `'pow'`       | [`powerScale(alpha)`](#stretching)           | The exponent: below 1 gives more of the ramp to the low values (0.4 is a good start for a population), above 1 gives more to the high values. No change: 1. |
| `'powInv'`    | [`powerInverseScale(alpha)`](#stretching)    | The exponent. The mirror image of `'pow'`: `1 - (1 - t)^(1/alpha)`. No change: 1.                                                                           |
| `'exp'`       | [`exponentialScale(alpha)`](#stretching)     | The base. No change: 0.                                                                                                                                     |
| `'log'`       | [`logarithmicScale(alpha)`](#stretching)     | The base: a negative base gives more of the ramp to the low values, which is the usual choice for a population (-7 is a good start). No change: 0.          |
| `'circle'`    | [`circularScale(alpha)`](#stretching)        | The circularity, between 0 (no stretching) and 1 (a quarter of circle).                                                                                     |
| `'circleInv'` | [`circularInverseScale(alpha)`](#stretching) | The circularity, between 0 (no stretching) and 1.                                                                                                           |

The stretching can be changed at any time (`style.stretching = { fun: 'pow', alpha: 0.4 }`, then `map.redraw()`), as in [this example](https://eurostat.github.io/gridviz/examples/basics/stretching.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/stretching.html)), which shows how each function changes the same map. A color legend can write the value of a position `t` of its bar with the `invert` function of the stretching function (`gridviz.logarithmicScale(-7).invert(t)`, in the `textScale` option of the legend).

### Square color category WebGL style

[![square color webgl category style](img/styles/squarecolorcatwgl_lc.png)](https://eurostat.github.io/gridviz/examples/styles/squarecolorcatwgl.html)

Class: `gridviz.SquareColorCategoryWebGLStyle`. Options, plus the options common to all the styles:

| Option  | Type                                       | Default                       | Description                                                                        |
| ------- | ------------------------------------------ | ----------------------------- | ---------------------------------------------------------------------------------- |
| `code`  | `function(cell, resolution, z, viewScale)` | -                             | The category of the cell: a key of `color`. A cell without category is not drawn.  |
| `color` | object                                     | -                             | The color of each category: `{ category1: 'red', category2: '#00ff00' }`.          |
| `size`  | `function(resolution, z)`                  | the resolution plus 0.2 pixel | The size of the squares, in geographical unit. All the squares have the same size. |

This style displays each cell as a square, with a changing color based on a categorical variable. This style uses webGL and should thus be used to display grid cells at detailed resolutions. As for the [Square color WebGL style](#square-color-webgl-style), the squares are drawn as triangles when they are large, so that there are no gaps in the grid when zoomed in.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/squarecolorcatwgl.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/squarecolorcatwgl.html)).

### Circle color size WebGL style

[![circle color size webgl style](img/styles/circlecolorsize_wgl.png)](https://eurostat.github.io/gridviz/examples/styles/circlecolorsize_webgl.html)

This style displays each cell as a circle, with a changing color and size. It does the same as the _circle_ shape of the [Shape/Color/Size style](#shapecolorsize-style), but with webGL: all the circles of the style are drawn at once by the GPU, and copied on the map in a single operation. It should be used rather than the Shape/Color/Size style when there are many circles (tens of thousands or more), for example on a big screen or at detailed resolutions, and when the style has a `blendOperation` such as `'multiply'`: it is then applied once for the style instead of once for each circle. It needs webGL 2. Without it, the circles are drawn one by one, as the Shape/Color/Size style does.

```javascript
new gridviz.CircleColorSizeWebGLStyle({
    color: (cell, resolution, z, viewScale) => 'rgb(0,200,235)', // the color of the circle
    size: (cell, resolution, z, viewScale) => resolution * 0.5, // its diameter, in geographical unit. 0 to not draw it
    alpha: () => 0.85,
    blendOperation: () => 'multiply',
})
```

| Option           | Type                                                 | Default                    | Description                                                                                                                        |
| ---------------- | ---------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `color`          | string or `function(cell, resolution, z, viewScale)` | `'#EA6BAC'`                | The color of the circle of a cell: any CSS color, with its opacity if it has one. A cell without color (or `'none'`) is not drawn. |
| `size`           | number or `function(cell, resolution, z, viewScale)` | the resolution of the grid | The diameter of the circle, in geographical unit (not in pixels). A cell without size (0) is not drawn.                            |
| `viewScale`      | function                                             | -                          | As for the other styles: a scale computed from the cells in the view, given to `color` and `size`.                                 |
| `filter`         | `function(cell)`                                     | -                          | A cell for which it returns false is not drawn.                                                                                    |
| `offset`         | `function(cell, resolution, z)`                      | no offset                  | Moves the circles, in geographical unit: `{dx, dy}`.                                                                               |
| `alpha`          | `function(z)`                                        | opaque                     | The opacity of the style, applied once to all its circles.                                                                         |
| `blendOperation` | `function(z)`                                        | `'source-over'`            | How the style is blended with what is below, applied once to all its circles: `'multiply'`, `'screen'`...                          |
| `visible`        | boolean or `function(z)`                             | `true`                     | Whether the style is drawn, at a zoom level.                                                                                       |

A few things to know:

-   The circles of one style do not blend with each other: they are all drawn first, then blended with what is below. To show several variables with circles which blend, use one style per variable, as in the examples below (nested circles, and a Venn diagram as legend).
-   The edge of a circle is anti-aliased. A circle with a diameter under a pixel is drawn very faint: give it a minimum size in the `size` function if it should stay visible.
-   The [interactive legends](#interactive-legends) work with this style: when a legend swatch is hovered, only the circles of that color are drawn.
-   Legends are added as for the other styles, with `style.legends = [...]`. The styles of this kind on a page share one webGL 2 context, so they do not use up the contexts of the browser.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/circlecolorsize_webgl.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/circlecolorsize_webgl.html)): the size and the color of the circles follow two variables.
-   See [this multivariate map with nested circles and a Venn diagram legend](https://eurostat.github.io/gridviz/examples/test/venn/birth/index.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/test/venn/birth/index.html)): one style per place of birth, blended by multiplication. There are [five others](https://eurostat.github.io/gridviz/examples/#Styles/Circle%20color%20size%20WebGL): crops, forests, air pollution, climate and residential mobility.

### Composition style

Class: `gridviz.CompositionStyle`. Options: `color`, `type`, `size`, `stripesOrientation`, `offsetAngle`, `agePyramidHeight`, `pieChartInternalRadiusFactor`, plus the options common to all the styles.

[![composition style](img/styles/composition_flag.png)](https://eurostat.github.io/gridviz/examples/styles/composition_types.html)
[![composition style](img/styles/composition_piechart.png)](https://eurostat.github.io/gridviz/examples/styles/composition_types.html)
[![composition style](img/styles/composition_ring.png)](https://eurostat.github.io/gridviz/examples/styles/composition_types.html)
[![composition style](img/styles/composition_halftone.png)](https://eurostat.github.io/gridviz/examples/styles/composition_types.html)
[![composition style](img/styles/composition_random.png)](https://eurostat.github.io/gridviz/examples/styles/composition_types.html)

This style shows a composition at cell level in various different ways: Flags, pie charts, rings, segments, radar, age pyramid and halftone.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/composition_types.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/composition_types.html)).

### Segment style

Class: `gridviz.SegmentStyle`. Options: `color`, `width`, `length`, `orientation`, plus the options common to all the styles.

[![segment style](img/styles/segment_width.png)](https://eurostat.github.io/gridviz/examples/styles/segment_width.html)
[![segment style](img/styles/segment_random.png)](https://eurostat.github.io/gridviz/examples/styles/segment_random.html)

This style displays each cell as a segment with a changeable color, length, width and orientation.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/segment_width.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/segment_width.html)).
-   See [this example with random segment orientation, color, length and width](https://eurostat.github.io/gridviz/examples/styles/segment_random.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/segment_random.html)).

### Stroke style

Class: `gridviz.StrokeStyle`. Options: `strokeColor`, `size`, `strokeWidth`, `shape`, plus the options common to all the styles.

[![stroke style](img/styles/stroke.png)](https://eurostat.github.io/gridviz/examples/styles/stroke.html)
[![stroke style](img/styles/stroke_random.png)](https://eurostat.github.io/gridviz/examples/styles/stroke_random.html)

This style shows the stroke of each cell with different colors, widths, shapes and sizes. This style can be used in addition to others to show the cell strokes on top of those other styles.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/stroke.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/stroke.html)).
-   See [this an example with random color, size, width and shape](https://eurostat.github.io/gridviz/examples/styles/stroke_random.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/stroke_random.html)).

## Advanced styles

### Dot density style

Class: `gridviz.DotDensityStyle`. Options: `dotNumber`, `exactDotNumber`, `color`, `dotSize`, `sigma`, plus the options common to all the styles. By default a cell has one dot more than `dotNumber`, so every cell has at least one. With `exactDotNumber: true` it has `dotNumber` dots, none for 0, and a number with decimals is rounded at random so that small numbers stay right on average.

[![dot density style](img/styles/dotdensity.png)](https://eurostat.github.io/gridviz/examples/styles/dotdensity.html)
[![dot density style](img/styles/dotdensity_random.png)](https://eurostat.github.io/gridviz/examples/styles/dotdensity_random.html)

This style displays each cell as randomly located points, with changeable density and color.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/dotdensity.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/dotdensity.html)).
-   See [this example with random colors](https://eurostat.github.io/gridviz/examples/styles/dotdensity_random.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/dotdensity_random.html)).

### Pillars style

Class: `gridviz.PillarStyle`. Options: `height`, `color`, `width`, `simple`, `viewHeightFactor`, `viewSX`, `viewSY`, `shadowDirection`, `shadowFactor`, `shadowColor`, `outlineCol`, `outlineWidthPix`, plus the options common to all the styles.

[![pillars style](img/styles/pillar.png)](https://eurostat.github.io/gridviz/examples/styles/pillar.html)
[![pillars style](img/styles/pillar_simple.png)](https://eurostat.github.io/gridviz/examples/styles/pillar_simple.html)

This style shows the grid cells as 3D pillars or, with changeable height, width and color.

Pillar heights are capped at half the camera height, keeping the perspective denominator away from zero. Non-finite or non-positive heights and widths, invalid cell coordinates and invalid camera geometry are skipped. This also bounds shadow lengths when a height callback returns extreme values; ordinary pillars below the cap keep their existing appearance.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/pillar.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/pillar.html)).
-   See [this basic example with simple style](https://eurostat.github.io/gridviz/examples/styles/pillar_simple.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/pillar_simple.html)).

### Ternary style

There is no style of its own: the cells are drawn with a [Shape/Color/Size style](#shapecolorsize-style) whose color comes from a ternary classifier, and the `gridviz.TernaryLegend` shows the colors (see [TernaryLegend](#ternarylegend)).

[![ternary map style](img/styles/ternary.png)](https://eurostat.github.io/gridviz/examples/styles/ternary_age_DE.html)

Ternary maps use color to show a composition according to three categories. Three different color hue are defined, that correspond to each of the three categories. The cells color is then selected according to the relative importance of the three categories. When two of the three categories are more important that the third, a color mix is used. A central class may be defined to show cases where the three categories are relativelly well balanced.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/ternary_age_DE.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/ternary_age_DE.html)).
-   See [this other example](https://eurostat.github.io/gridviz/examples/demos/FR_age_ternary.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/demos/FR_age_ternary.html)).

Note that this style is not really a new style - it relies on a specific classifier.

### Text style

Class: `gridviz.TextStyle`. Options: `text`, `color`, `fontSize`, `fontFamily`, `fontWeight`, plus the options common to all the styles.

[![text style](img/styles/text_elevation.png)](https://eurostat.github.io/gridviz/examples/styles/text_elevation.html)
[![text style](img/styles/text.png)](https://eurostat.github.io/gridviz/examples/styles/text.html)

This style shows the grid cells as text labels. The text, its color and font size can be set according to some cell values.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/text_elevation.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/text_elevation.html)).
-   See the [Christmas map demo](https://eurostat.github.io/gridviz/examples/demos/christmas.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/demos/christmas.html)), which uses emojis for population and Copernicus land cover, with Euronym placenames over the Statistical Atlas elevation background, a white sea, a scrollable festive legend, wrapping tooltips, a font selector that previews its page and map-label fonts (including a larger Christmas font), and a population-only size exponent control. The minimum-pixels slider adjusts to the population resolutions that fit the map's responsiveness limit.
-   See [this example](https://eurostat.github.io/gridviz/examples/styles/text.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/text.html)).

### Image style

Class: `gridviz.ImageStyle`. Options: `image`, `size`, plus the options common to all the styles.

[![image style](img/styles/image_kitten.png)](https://eurostat.github.io/gridviz/examples/styles/image_kitten.html)
[![chernoff faces image style](img/styles/image_chernoff.png)](https://eurostat.github.io/gridviz/examples/styles/image_chernoff.html)

This style shows the grid cells as an image. The image and its size can be set according to some cell values.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/image_kitten.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/image_kitten.html)).
-   See [this example, with Chernoff faces](https://eurostat.github.io/gridviz/examples/styles/image_chernoff.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/image_chernoff.html)).

### Time series style

Class: `gridviz.TimeSeriesStyle`. Options: `ts`, `noData`, `offsetX`, `width`, `offsetY`, `height`, `anchorModeY`, `lineWidth` (`function(cell, resolution, z, viewScale)`, 1.5 pixel by default), `color`, plus the options common to all the styles.

[![time series style](img/styles/timeseries.png)](https://eurostat.github.io/gridviz/examples/styles/time_series.html)

This style shows the grid cells as a time series chart. It is particulary suitable to show data that has high temporal granularity and low geographical granurality (variation across time rather than space). The time series charts can be colored and sized according to other variables.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/time_series.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/time_series.html)).

## Side styles

The **side styles** are special:They do not display the cells, but their sides. They can be used to show discontinuities between cell values with, for example, some shadow effect.

### Side style

Class: `gridviz.SideStyle`. Options: `color`, `width`, `length`, `diamond`, plus the options common to all the styles.

[![side style](img/styles/side.png)](https://eurostat.github.io/gridviz/examples/styles/side.html)

This style displays the sides of the cells as segments with different colors and widths, depending on the values of the 2 adjacent cells.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/side.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/side.html)).

### Side category style

Class: `gridviz.SideCategoryStyle`, which extends the side style. Options: `code`, `color`, plus the options common to all the styles.

[![side category style](img/styles/sidecat.png)](https://eurostat.github.io/gridviz/examples/styles/sidecat.html)

This style displays the sides of the cells as segments with different colors depending on the categories of the 2 adjacent cells.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/sidecat.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/sidecat.html)).

### Contour style

Class: `gridviz.SideTanakaStyle`, with the same color for all the lines (see the [Tanaka style](#tanaka-style) for its options).

[![contour style](img/styles/side_contour.png)](https://eurostat.github.io/gridviz/examples/styles/side_contour.html)

This style displays the sides of the cells depending on discontinuities between the 2 adjacent cells, like contour lines. For this style, the Tanaka style is simply reused with the same color for all lines.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/side_contour.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/side_contour.html)).

### Isometric fence style

Class: `gridviz.IsoFenceStyle`. Options: `color`, `height`, `angle`, `cornerLineStrokeColor`, `cornerLineWidth`, `sVert`, `sHor`, plus the options common to all the styles.

[![Isometric fence style](img/styles/isofence.png)](https://eurostat.github.io/gridviz/examples/styles/isofence.html)

This style shows the composition of a total quantity into categories as vertical cross-sections oriented toward North-South and East-West. It is an alternative to [composition style](#composition-style). It may also be seen as a bi-directional [joyplot style](#joyplot-style) showing categories - note that when **angle** value is set to 90°, the style is equivalent to a joyplot. This style was inspired by the [USGS geologic isometric fence diagrams (1953)](https://pubs.usgs.gov/pp/0228/).

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/isofence.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/isofence.html)).

### Shading style

[![shading style](img/styles/shading.png)](https://eurostat.github.io/gridviz/examples/styles/side_hillshading.html)

This style shows the relief of an elevation grid as hillshading. It is based on the [side style](#side-style): for each side between two adjacent cells, it draws a segment which is light when the side faces the top left and dark when it faces the bottom right, with an opacity proportional to the elevation difference between the two cells (relative to the biggest difference in the view). Use it over a hypsometric colour style to give an impression of relief.

```javascript
new gridviz.ShadingStyle({
    elevation: 'v', // the name of the elevation property of the cells
    scale: gridviz.exponentialScale(-1), // optional: stretches the elevation differences
    colorTopLeft: '255,155,155', // 'r,g,b'
    colorBottomRight: '0,0,100',
})
```

| Option             | Type                      | Default         | Description                                                                                                                                                                 |
| ------------------ | ------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `elevation`        | string                    | -               | The name of the cell property with the elevation. Required. A side next to a cell without elevation (or with a zero one) is not drawn.                                      |
| `colorTopLeft`     | string                    | `'255,255,255'` | The color of the sides which face the top left, as `'r,g,b'`.                                                                                                               |
| `colorBottomRight` | string                    | `'0,0,0'`       | The color of the sides which face the bottom right, as `'r,g,b'`.                                                                                                           |
| `revert`           | boolean                   | `false`         | Swaps the two colors, to show depressions as hills.                                                                                                                         |
| `scale`            | `function(number):number` | linear          | Stretches the opacity, from a value within [0,1] (the elevation difference relative to the biggest one in the view) to a value within [0,1]. See [stretching](#stretching). |
| `width`            | number                    | 2 pixels        | The width of the segments, in geographical unit. By default 2 pixels, and at most a third of the resolution.                                                                |
| `diamond`          | boolean                   | `false`         | Draws the sides as diamonds, as the [side style](#side-style) does.                                                                                                         |

The other options of the [side style](#side-style) and of the styles in general (`filter`, `alpha`, `blendOperation`, `visible`...) can be used too.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/side_hillshading.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/side_hillshading.html)).

## Esthetic styles

### JoyPlot Style

Class: `gridviz.JoyPlotStyle`. Options: `height`, `lineColor`, `lineWidth`, `fillColor`, plus the options common to all the styles.

[![joyplot style](img/styles/joyplot.png)](https://eurostat.github.io/gridviz/examples/styles/joyplot.html)
[![joyplot style](img/styles/joyplot_full.png)](https://eurostat.github.io/gridviz/examples/styles/joyplot_shading.html)
[![joyplot style](img/styles/joyplot_random.png)](https://eurostat.github.io/gridviz/examples/styles/joyplot_random.html)

This style shows cell rows in the form of a 'joyplot' - named after Joy Division's "Unknown Pleasures" album cover. For joyplot style showing composition by categories, or for various orientations and perspective angles, see [isometric fence style](#isometric-fence-style).

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/joyplot.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/joyplot.html)).
-   See [this an example of shaded joyplot](https://eurostat.github.io/gridviz/examples/styles/joyplot_shading.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/joyplot_shading.html)).
-   See [this an example with random colors](https://eurostat.github.io/gridviz/examples/styles/joyplot_random.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/joyplot_random.html)).

### Mosaic style

Class: `gridviz.MosaicStyle`. Options: `color`, `mosaicFactor`, `shadowFactor`, `shadowColor`, plus the options common to all the styles.

[![mosaic style](img/styles/mosaic_basic.png)](https://eurostat.github.io/gridviz/examples/styles/mosaic.html)
[![mosaic style](img/styles/mosaic_roman.png)](https://eurostat.github.io/gridviz/examples/styles/mosaic_full.html)

This style shows the cell as pseudo-irregular square shapes giving a [mosaic](https://en.wikipedia.org/wiki/Mosaic) effect. The cells are colored depending on a variable.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/mosaic.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/mosaic.html)).
-   See [this roman style example](https://eurostat.github.io/gridviz/examples/styles/mosaic_full.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/mosaic_full.html)).

### Ninja star style

Class: `gridviz.NinjaStarStyle`. Options: `color`, `size`, `shape`, plus the options common to all the styles.

[![Ninja star style](img/styles/ninja_star.png)](https://eurostat.github.io/gridviz/examples/styles/ninja_star.html)
[![Ninja star style](img/styles/ninja_star_p.png)](https://eurostat.github.io/gridviz/examples/styles/ninja_star_p.html)

This style shows the cell as a star polygon whose compacity depends on a variable. The higher the value, the more compact the star: Maximum values correspond to a square, and minimum values correspond to a thin star. The shapes in between correspond to 4 branches stars looking like a ninja star.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/styles/ninja_star.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/ninja_star.html)).
-   See [this other example](https://eurostat.github.io/gridviz/examples/styles/ninja_star_p.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/ninja_star_p.html)) with stars parallel to the x/y axes.

### Tanaka style

Class: `gridviz.SideTanakaStyle`. Options: `classifier`, `width`, `length`, `colorDark`, `colorBright`, `revert`, `diamond`, `limit`, plus the options common to all the styles.

[![tanaka style](img/styles/tanaka.png)](https://eurostat.github.io/gridviz/examples/styles/tanaka.html)

This style shows the grid cells in a [Tanaka style](https://manifold.net/doc/mfd9/example__tanaka_contours.htm), that is with discrete colors and a shadow effect.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/tanaka.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/tanaka.html)).

### Lego style

Class: `gridviz.LegoStyle`. It makes a list of styles, one for each color of the bricks: `gridviz.LegoStyle.get(value, breaks, colors, opts)`, where `value` is a function of a cell, `breaks` the class limits and `colors` the color of each class (`opts`: `colDark` and `colBright`, the colors of the sides and of the top of the bricks, and `filter`). There is one more color than breaks: with the breaks `[100, 200]`, the colors are those of the values under 100, from 100 to 200, and over 200.

[![lego style](img/styles/lego.png)](https://eurostat.github.io/gridviz/examples/styles/lego.html)

This style shows the grid cells as lego bricks with changeable colors and height based on a quantitative variable.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/lego.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/lego.html)).
-   See [this example with a stretched color ramp](https://eurostat.github.io/gridviz/examples/styles/lego_stretched.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/lego_stretched.html)).

**Migrating from version 2.** The `tFun` option of version 2, which gave the position of a cell on the color ramp (for example `tFun: (v, r, s, zf) => sExpRev((v - s.min) / (s.max - s.min), -7)`), does not exist anymore: a brick has the color of its class. To get the same colors for the same values, take the classes the stretching would give: `gridviz.stretchedBreaks(min, max, classNumber, stretching)` returns the class limits which a stretching function maps to the limits between the classes of the color ramp. Then take a color for each class.

```javascript
const classNumber = 8
// the stretching of version 2, sExpRev(t, -7), is now gridviz.logarithmicScale(-7)
const breaks = gridviz.stretchedBreaks(0, 1400000, classNumber, gridviz.logarithmicScale(-7))
const colors = Array.from({ length: classNumber }, (_, i) => d3.interpolateYlOrRd((i + 0.5) / classNumber))
const styles = gridviz.LegoStyle.get((cell) => +cell.population, breaks, colors)
```

The breaks are fixed: unlike with `tFun`, the minimum and maximum are not taken from the cells in the view. Give the values of the data (or the ones you want for the whole map) for `min` and `max`.

### Lego category style

Class: `gridviz.LegoStyle`, with `gridviz.LegoStyle.getCategory(code, color, opts)`: `code` is a function of a cell which returns its category and `color` the color of each category. Options: `colDark`, `colBright`, `filter`, and `heightClass`, a function of a cell returning the height of its bricks as a whole number, for a second variable: shaded steps are drawn between different heights, and `tanaka` gives more options for them (see the [Tanaka style](#tanaka-style)).

[![lego style](img/styles/lego_category.png)](https://eurostat.github.io/gridviz/examples/styles/lego_category.html)

This style shows the grid cells as lego bricks with changeable colors based on a categorical variable.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/lego_category.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/lego_category.html)).

### Shading ray casting style

[![shading ray casting style](img/styles/shading_raycasting.png)](https://eurostat.github.io/gridviz/examples/styles/shading_raycasting.html)

This style draws the shadows which the relief casts on the ground, for a given position of the sun. For each cell, a ray is cast towards the sun across the elevation grid: the cell is in the shadow when the relief hides the sun from it. The cells in the shadow are drawn as squares of a single color, usually black with some transparency, above a hypsometric colour style.

```javascript
const shadows = new gridviz.ShadingRayStyle({
    elevation: (cell) => cell.v, // the elevation of a cell
    sunAzimuth: () => 2.356, // radians, clockwise from north: here, the sun is in the south-east
    sunAltitude: () => 0.2, // radians, above the horizon
    color: () => 'black', // the color of the shadows
    alpha: () => 0.4, // as any style: the opacity of the shadows
})
```

| Option           | Type                                        | Default         | Description                                                                                                                      |
| ---------------- | ------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `elevation`      | `function(cell):number`                     | -               | The elevation of a cell. Required.                                                                                               |
| `sunAzimuth`     | `function(resolution, z, viewScale):number` | `() => 2.356`   | The direction of the sun, in radians, clockwise from the north (0 is north, π/2 east, π south). The default is 135°: south-east. |
| `sunAltitude`    | `function(resolution, z, viewScale):number` | `() => 0.2`     | The height of the sun above the horizon, in radians (0.2 is about 11°). The lower the sun, the longer the shadows.               |
| `color`          | `function(resolution, z, viewScale):string` | `() => 'black'` | The color of the shadows.                                                                                                        |
| `undefinedValue` | number                                      | `0`             | The elevation to use for the cells without elevation (such as the sea).                                                          |

The shadows are computed from the cells of the view, each time the map is drawn. Their computation is heavy when there are many cells, so use a rather high `minPixelsPerCell` for the layer (the example uses 2). The styles options (`filter`, `alpha`, `blendOperation`, `visible`...) can be used too, to change them from a user interface for example.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/shading_raycasting.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/shading_raycasting.html)), where the position of the sun can be changed.

## Kernel smoothing

[![kernel smoothing](img/styles/kernel_smoothing.png)](https://eurostat.github.io/gridviz/examples/styles/kernelsmoothing.html)

This style allows applying a gaussian kernel smoothing to the input grid. Other styles can then be used on the smoothed grid - this style is thus more a 'filter' than a proper style.

Note that this style is available within the [gridviz-smoothing](https://github.com/eurostat/gridviz-smoothing) extension which need to be added as: `<script src="https://cdn.jsdelivr.net/npm/gridviz-smoothing"></script>`.

-   See [this elementary example](https://eurostat.github.io/gridviz-smoothing/example/kernelsmoothing_small.html) ([code](https://github.com/eurostat/gridviz-smoothing/blob/master/example/kernelsmoothing_small.html)).
-   See [this example](https://eurostat.github.io/gridviz/examples/styles/kernelsmoothing.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/kernelsmoothing.html)).

The kernel smoothing computation relies on the [fast-kde](https://www.npmjs.com/package/fast-kde) library, which produces smoothing approximation very fast. Note that the approximation degrades significantly for weak smoothing (for low sigma values).

## Interpolation

[![interpolator](img/styles/interpolator.png)](https://eurostat.github.io/gridviz/examples/styles/interpolator.html)

The _Interpolator_ computes new values for the cells in between the cells of a grid, to show a coarse grid as a smooth surface. Like the [kernel smoothing](#kernel-smoothing), it is more a 'filter' than a proper style: it does not draw anything by itself, it makes a finer grid by bilinear interpolation and draws it with the styles it is given.

```javascript
const interpolator = new gridviz.Interpolator({
    value: (cell) => cell.v, // the value to interpolate
    targetResolution: (resolution, z) => resolution / 5, // the resolution of the interpolated cells
    interpolatedProperty: 'v', // the cells of the interpolated grid have their value under this property
})
// the styles which draw the interpolated cells, as the ones of a layer would
interpolator.styles.push(new gridviz.SquareColorWebGLStyle({ tFun: (cell) => cell.v / 4000 }))

const layer = new gridviz.GridLayer(dataset, [interpolator])
```

| Option                 | Type                             | Default           | Description                                                                                                                                           |
| ---------------------- | -------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                | `function(cell):number`          | -                 | The value to interpolate. Required.                                                                                                                   |
| `targetResolution`     | `function(resolution, z):number` | `(r, z) => r / 5` | The resolution of the interpolated cells. The ratio between the resolution of the grid and this one is rounded to an integer, so make sure it is one. |
| `interpolatedProperty` | string                           | `'value'`         | The property of the interpolated cells which holds the interpolated value. The styles read the value from it.                                         |
| `nodataHandling`       | `'zero'` or `'average'`          | `'zero'`          | What to do with the neighbour cells without value: take zero, or the average of the surrounding cells.                                                |
| `styles`               | array of styles                  | `[]`              | The styles which draw the interpolated cells. They are drawn at the target resolution, with their own `alpha`, `blendOperation` and `visible`.        |

The cells with a zero value after interpolation are not drawn. Since there are many more interpolated cells than cells, using the WebGL styles to draw them is recommended.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/interpolator.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/interpolator.html)): an elevation grid shown with hypsometric colors, with a slider for the interpolation.

### Random walk interpolation, for categories

[![random walk interpolator](img/styles/interpolator_randomwalk.png)](https://eurostat.github.io/gridviz/examples/styles/interpolator_randomwalk.html)

A category (a land cover, for example) can not be interpolated like a number: there is nothing between a forest and a field. The _RandomWalkInterpolator_ makes a finer grid from a grid of categories, with the random walk interpolator of [Spatial interpolators in Observable Plot](https://observablehq.com/@observablehq/plot-raster-interpolators) (VISU 2023). It is used as the _Interpolator_ is, and its styles draw the finer grid. Each cell of the finer grid takes the category of the first cell of the original grid which a random walk, starting from it, reaches: the cells of the original grid are points, at their center, and a cell takes most of the time the category of its closest neighbors. The limits between the categories become irregular, with fine details, instead of the squares of the grid.

```javascript
const interpolator = new gridviz.RandomWalkInterpolator({
    value: (cell) => cell.clc, // the category of the cell. A cell for which it returns undefined is not interpolated.
    targetResolution: (resolution, z) => resolution / 5, // the resolution of the finer grid
    interpolatedProperty: 'clc', // the cells of the finer grid have their category under this property
})
// the styles which draw the finer grid
interpolator.styles.push(new gridviz.SquareColorCategoryWebGLStyle({ code: (cell) => cell.clc, color: colors }))

const layer = new gridviz.GridLayer(dataset, [interpolator])
```

| Option                 | Type                             | Default            | Description                                                                                                                                                                                                                  |
| ---------------------- | -------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                | `function(cell)`                 | -                  | The category of the cell, a string or a number. Required.                                                                                                                                                                    |
| `targetResolution`     | `function(resolution, z):number` | `(r, z) => r / 5`  | The resolution of the finer grid. The ratio between the resolution of the grid and this one is rounded to an integer.                                                                                                        |
| `interpolatedProperty` | string                           | `'value'`          | The property of the cells of the finer grid which holds the category. The styles read the category from it.                                                                                                                  |
| `maxSteps`             | `function(factor):number`        | `(f) => 6 * f * f` | The maximum number of steps of a random walk, from the ratio between the resolutions. A longer walk makes smoother limits, and takes more time. A walk which has not reached a cell takes the category of the cell it is in. |
| `seed`                 | number                           | `0`                | A number to change the random walks. Only the cells at the limits between categories change with it, so the effect is small.                                                                                                 |
| `styles`               | array of styles                  | `[]`               | The styles which draw the cells of the finer grid.                                                                                                                                                                           |

The random walks start from the position of each cell of the finer grid: the result does not change when the map is panned or drawn again, only with the `seed`. A factor of 4 to 6 gives a good result in a fraction of a second for the cells of a screen: the cost grows with the square of the factor, and with the number of cells.

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/interpolator_randomwalk.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/interpolator_randomwalk.html)): the land cover of Corine Land Cover at 5 km, made finer with the random walk interpolator, with a choice between the cells of the grid and the interpolation, and a slider for the detail of the finer grid.

## Custom styles

A style is an instance of `gridviz.Style`, which can be freely defined through the **drawFun**. It specifies how to draw the list of cells within the view on the map canvas:

```javascript
new gridviz.Style({
    drawFun: (cells, geoCanvas, resolution) => {
        const ctx = geoCanvas.offscreenCtx // draw here, in geographical coordinates
        for (const cell of cells) ctx.fillRect(cell.x, cell.y, resolution, resolution)
    },
})
```

The options common to all the styles can be used. Two helpers are exported for custom styles: `gridviz.nice(v)`, which rounds a value down to a round number (a power of ten, or a multiple of it), and `gridviz.cellsToMatrix(cells, resolution, valueFunction)`, which puts the cells in a matrix (a list of rows, from top to bottom), to compute on neighbour cells.

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/custom_style.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/custom_style.html)) to define a simple style to draw each cell as an arrow symbol.

## Background layer

Background image layers may be defined:

-   as a tiled layer: See [this example](https://eurostat.github.io/gridviz/examples/basics/background.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/background.html)) or [this other example](https://eurostat.github.io/gridviz/examples/basics/background_gisco.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/background_gisco.html)).
-   or from a [OGC WMS - Web Map Service](https://www.ogc.org/standard/wms/): See [this example](https://eurostat.github.io/gridviz/examples/basics/background_WMS.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/background_WMS.html)).
-   or as a single image file: See [this example](https://eurostat.github.io/gridviz/examples/basics/background_image.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/background_image.html)).

## Foreground information

Foreground layers may be defined such as:

-   label layers: See [this example](https://eurostat.github.io/gridviz/examples/basics/labels.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/labels.html)) or [this other example](https://eurostat.github.io/gridviz/examples/basics/labels_.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/labels_.html)).
-   boundaries layers: See [this example](https://eurostat.github.io/gridviz/examples/basics/boundaries.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/boundaries.html)).
-   points layers: See [this example](https://eurostat.github.io/gridviz/examples/basics/points.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/points.html)).

## Transparency

To handle layer and style transparency, blending modes and alpha values may be defined at layer or style level. These values may be set according to the zoom level.

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/blending_alpha.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/blending_alpha.html)).

## Tooltip

A tooltip shows information about the grid cell under the mouse pointer. By default, it lists the properties of the cell with the names of the columns of the data (`TOT_P_2021`, `CNTR_ID`...). That is fine to explore a dataset, but a map for other people should give a `cellInfoHTML` which writes the values for a reader: a label and a unit ("2021 population: 13,007"), a name instead of a code ("Germany" instead of `DE`), and a number formatted with `toLocaleString()`.

-   The text is the `cellInfoHTML` option of the [GridLayer](#gridlayer): a function of the cell which returns HTML, or `'none'` for no tooltip. See [this example](https://eurostat.github.io/gridviz/examples/basics/tooltip.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/tooltip.html)).
-   The tooltip itself is set with the `tooltip` option of the map:

```javascript
new gridviz.Map(document.getElementById('map'), {
    tooltip: { maxWidth: 'none', fontSize: '0.9rem' },
})
```

| Option                            | Default                                                             | Description                                                                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maxWidth`                        | `'20em'`                                                            | The widest the tooltip can be. What does not fit is clipped: use `'none'` for a tooltip with long lines.                                                                                                       |
| `fontSize`, `font-family`         | `'1rem'`, `'Helvetica Neue', Arial, Helvetica, sans-serif`          | The text.                                                                                                                                                                                                      |
| `color`, `lineHeight`             | `'#171a22'`, `'1.5'`                                                | The color of the text and the height of its lines.                                                                                                                                                             |
| `background`, `padding`           | `'white'`, `'4px'`                                                  | The inside of the tooltip.                                                                                                                                                                                     |
| `border`, `border-radius`         | `'1px solid #d5d5d5'`, `'6px'`                                      | Its outline.                                                                                                                                                                                                   |
| `box-shadow`                      | `'0px 4px 6px rgba(0, 0, 0, 0.1), 0px 1px 3px rgba(0, 0, 0, 0.08)'` | Its shadow.                                                                                                                                                                                                    |
| `xOffset`, `yOffset`              | `30`, `20`                                                          | Its distance from the pointer, in pixels. `xMouseOffset` and `yMouseOffset` shift the point where the mouse is taken, for example so that the cursor does not cover the cell which is highlighted (default 0). |
| `transitionDuration`              | `100`                                                               | The duration of its fade in and out, in milliseconds.                                                                                                                                                          |
| `parentElement`, `tooltipElement` | the map container, a new element                                    | Where the tooltip is added, and an element of the page to use as the tooltip instead of a new one.                                                                                                             |

The defaults are the look of the tooltips of the statistical atlas. The tooltip has the class `gridviz-tooltip`, so that a stylesheet can restyle it (the inline styles need `!important` to be overridden).

## Buttons

The map has a zoom button and a full screen button, added with two methods which can be chained:

```javascript
const map = new gridviz.Map(document.getElementById('map'), { x: 4500000, y: 2900000, z: 3000 })
    .addZoomButtons()
    .addFullscreenButton()
```

-   `addZoomButtons({ id, class, x, y, onZoom, delta, reciprocalZoom })`: the two buttons "+" and "−". `delta` is the change of zoom at each click (0.2 by default), and `onZoom` a function called after it. With `reciprocalZoom: true` and `0 < delta < 1`, zooming in and back out returns to the same zoom, unless a limit intervenes. The old asymmetric steps remain the default. By default the buttons are 10 pixels from the right and from the top.
-   `addFullscreenButton({ id, class, x, y })`: by default 10 pixels from the right and 90 pixels from the top.
-   `x` and `y` are the distances, in pixels, of the button from the left and from the top of the map. `class` adds your own CSS classes.
-   On a touch screen, the zoom buttons are bigger (48 pixels), unless the page sets `--gridviz-button-size` itself, and only the button which is pressed is lit, not both. The hover color is for the mouse.

See [this example](https://eurostat.github.io/gridviz/examples/basics/buttons.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/buttons.html)). The look of the buttons is the one of the map controls of the statistical atlas, and can be changed with CSS variables: see [styling the rest of the map](#styling-the-rest-of-the-map-from-a-stylesheet).

## View scale

For some predefined style parameters, _viewscale_ parameter allows defining styling parameters based on the cells within the map view only. This parameter is an object computed only once from the cells within the view. It may be used for example to compute the minimum and maximum values of these cells and adapt a color scale to this for a better contrast. It should generally be used to compute scales that are view dependant - hence the name _viewscale_.

-   See [this basic example](https://eurostat.github.io/gridviz/examples/basics/viewscale_basic.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/viewscale_basic.html)).
-   See [this more advanced example](https://eurostat.github.io/gridviz/examples/basics/viewscale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/viewscale.html)) using some predefined function.

### View scale functions

Gridviz makes the usual view scales. Each one takes an object of options and returns a function of the cells in the view (a `viewScale` for a style). The `valueFunction` option, which gives the value of a cell, is required.

| Function                             | Gives                                                                                                                                                            | Other options                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `gridviz.viewScale`                  | A size, continuous from the minimum to the maximum value of the cells in the view (or in classes with `classNumber`). Has an `invert` function, for the legends. | `minValue`, `minSizePix`, `maxSizeFactor`, `range`, `domain`, `stretching`, `classNumber` |
| `gridviz.viewScaleQuantile`          | A size per class of equal number of cells (quantiles).                                                                                                           | `classNumber`, `minSizePix`, `maxSizeFactor`                                              |
| `gridviz.viewScaleColor`             | A color, continuous (from a `colorScale`) or in classes (from the `colors`).                                                                                     | `colorScale`, `colors`, `stretching`                                                      |
| `gridviz.viewScaleColorQuantile`     | A color per class of equal number of cells.                                                                                                                      | `classNumber`, `colors`, `colorScale`                                                     |
| `gridviz.viewScaleQuantileClassifer` | The class (quantile) of a value: a number. (The name is spelled like this in the code.)                                                                          | `classNumber`                                                                             |
| `gridviz.viewScaleCombination`       | Several view scales in one object, see below.                                                                                                                    | an object of view scales                                                                  |

See [this example](https://eurostat.github.io/gridviz/examples/legends/colorQuantileLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorQuantileLegendViewScale.html)) for quantiles.

### Classifiers

A few functions help to classify values, outside of a view scale:

-   `gridviz.classifier(breaks)` returns a function which gives the class (from 0 to `breaks.length`) of a value, and `gridviz.classifierMinMax(min, max, classNumber)` the same for classes of equal width.
-   `gridviz.colorClassifier(breaks, colors)` gives the color of the class of a value (one color more than breaks). `gridviz.discreteColors(colorScale, n)` makes the `n` colors of a color scale, to use as `colors`.
-   `gridviz.stretchedBreaks(min, max, classNumber, stretching)` makes the breaks of classes of equal width on a stretched scale.
-   `gridviz.ternaryClassifier(properties, totalFunction, opts)` and `gridviz.ternaryColorClassifier(properties, totalFunction, colors, opts)` classify a cell by the share of three properties (and give the color of its class), for a [ternary style](#ternary-style). Options: `center`, `centerCoefficient` (the central class), `withMixedClasses`, `colorInterpolation`, `mixedColors`, `centerColor`, `defaultColor`.

### One view scale for the color and the size

A style has one `viewScale`, but it can be an object: a view scale can compute the scale of the color and the scale of the size at once, for a style whose color and size follow two variables. `gridviz.viewScaleCombination` makes it from one view scale for each:

```javascript
const style = new gridviz.ShapeColorSizeStyle({
    shape: () => 'circle',
    size: (c, r, z, viewScale) => viewScale.size(+c.population),
    color: (c, r, z, viewScale) => viewScale.color(+c.change),
    viewScale: gridviz.viewScaleCombination({
        size: gridviz.viewScale({ valueFunction: (c) => +c.population, stretching: gridviz.logarithmicScale(-8) }),
        color: gridviz.viewScaleColor({ valueFunction: (c) => +c.change, colorScale: d3.interpolateRdBu }),
    }),
})
```

The legends take what they need from this object, so that each variable has its legend:

-   A [color legend](#colorlegend) writes its labels with its `textScale` option: `textScale: (t, viewScale) => viewScale?.color?.invert(t)`.
-   A [size legend](#sizelegend) takes the scale of the size with its `viewScaleFun` option: `gridviz.sizeLegendViewScale(value, { viewScaleFun: (viewScale) => viewScale.size })`.

Put them all in the legends of the style: `style.legends = [colorLegend, sizeLegends]`.

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/viewscale_color_size.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/viewscale_color_size.html)): the size of circles is the population, their color the change of the population, with a legend for each.

## Stretching

Most of [Gridviz](https://github.com/eurostat/gridviz/) styles rely on a continuous mapping from a statistical variable to a visual variable (color, size, etc.). The statistical distribution can be stretched with one of the _stretching functions_ listed below. These are continuous bijective functions defined from _[0,1]_ to _[0,1]_ intervals. They have different properties and should be chosen according to the data distribution. The amplitude of the stretching can be adjusted with a parameter.

| Stretching function      | Description                 | Stretching parameter                                       |
| ------------------------ | --------------------------- | ---------------------------------------------------------- |
| **powerScale**           | Polynomial function         | Power exponent, from 0 to Infinity. No change: 1           |
| **powerInverseScale**    | Polynomial inverse function | Power exponent, from 0 to Infinity. No change: 1           |
| **logarithmicScale**     | Logarithmic function        | Logarithmic base, from -Infinity to Infinity. No change: 0 |
| **exponentialScale**     | Exponential function        | Exponential base, from -Infinity to Infinity. No change: 0 |
| **circularScale**        | Circular                    | 0: no stretching. 1: perfect circle section                |
| **circularInverseScale** | Circular inverse            | 0: no stretching. 1: perfect circle section                |

For more information on these functions and an overview of how they differ, see:

-   [this basic example](https://eurostat.github.io/gridviz/examples/basics/viewscale_basic.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/viewscale_basic.html)).
-   [this other example based on webGL style](https://eurostat.github.io/gridviz/examples/basics/stretching.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/stretching.html)).
-   the [code](../src/utils/stretching.js)
-   those [graphs](https://observablehq.com/@jgaffuri/stretching)

## Legends

Gridviz offers several types of legends that are suited to different cartographic styles.

The legend elements are added within a default HTML element. To define where the legend elements should be added, see [this example](https://eurostat.github.io/gridviz/examples/legends/external_legend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/external_legend.html)).

Each legend can be customised using the 'D3-like' _style()_ function after constructing the legend, like so:

```javascript
new gridviz.SizeLegend({
    title: 'Number of inhabitants',
    exaggerationFactor: 0.8,
    shape: 'circle',
    fillColor: '#3E5791',
}).style('padding', '0px 5px')
```

### Legend options for hosts

-   `labelsAsHTML: true` on a legend makes its title and, for _ColorCategoryLegend_, its labels HTML instead of plain text, to italicise a word for example. It is off by default, and the text is not escaped, so only use it for text you trust.
-   `onLegendUpdate`, a function given to the _Map_ (or set on it afterwards), is called with the legend container each time the map has been drawn and its legends are in the container, for a host that adjusts them. Together with the `legendContainer` option, it lets an application render the legends straight into its own panel.

### Styling legends from a stylesheet

-   **CSS classes.** Every legend has the class `gridviz-legend` and one for its type (`gridviz-legend--discrete`, `--color`, `--category`, `--ternary`, `--size`, `--orientation`). The parts have `gridviz-legend-title`, `-label`, `-swatch`, `-tick` and, for a row of a category, size or orientation legend, `-category`. The drawing of a legend is an `svg` with `gridviz-legend-graphic` (inside a `gridviz-legend-symbol-wrapper` in a category row), the shapes of a size or orientation legend have `gridviz-legend-symbol`, the colour bar's group has `gridviz-legend-bar` and the ternary triangle's `gridviz-legend-triangle`. A swatch being hovered also has `gridviz-legend-swatch--active` (a category row `gridviz-legend-category--active`). Add your own class to a legend with the `className` option, for example to style one legend, like a "not available" entry, differently.
-   **CSS variables.** The font, its sizes and the padding are CSS variables with the usual values as fallback, so a page can change them without `!important`: `--gridviz-legend-font-family`, `--gridviz-legend-title-font-size`, `--gridviz-legend-title-font-weight`, `--gridviz-legend-label-font-size`, `--gridviz-legend-label-color`, `--gridviz-legend-padding`. An option given to the legend (`labelFontSize`, `padding`...) still wins. The default values are those of the legends of the statistical atlas: a title of 15px with a weight of 500, labels of 14px in `#333`, and the font stack of the tooltip.
-   **Width.** `width: 'fill'` on a _ColorLegend_ or a _ColorDiscreteLegend_ draws it at the width of the element the legends are in (the map's `legendContainer`), less its padding, each time the legend is drawn. A number of pixels is used as before.

### Styling the rest of the map from a stylesheet

The other elements gridviz creates have classes too, so that a page can restyle them (inline styles set by gridviz need `!important` to be overridden):

-   `gridviz-map`: the element the map is drawn in. `gridviz-canvas`: the map's canvas.
-   `gridviz-legends`: the element the legends are in, when gridviz makes it (not when you give a `legendContainer`).
-   `gridviz-tooltip`: the tooltip, also when you give your own `tooltipElement`.
-   `gridviz-button` on every button, with `gridviz-zoom-buttons` (and `gridviz-zoom-button--in` / `--out` on the two links inside it) or `gridviz-fullscreen-button` (its icon is `gridviz-fullscreen-icon`). The `class` option adds your own classes.
-   **Buttons.** The buttons look like the map controls of the statistical atlas: white, with a thin blue border, rounded corners, no shadow and a blue symbol. This is set with CSS variables, with the usual value as fallback, so that a page can change it without `!important`: `--gridviz-button-color` (`#0e47cb`, the symbol), `--gridviz-button-border-color` (`#0e47cb`), `--gridviz-button-background` (`#ffffff`), `--gridviz-button-hover-background` (`#f4f4f4`), `--gridviz-button-radius` (`10px`) and `--gridviz-button-size` (`38px`, the width and height of a button, border included).
-   **Tooltip and legends.** Their look (the font, the colours, the border, the radius and the shadow) is also the one of the statistical atlas. See the options of the tooltip above, and the CSS variables of the legends.

### Interactive legends

Hovering a swatch of a _ColorDiscreteLegend_, _ColorCategoryLegend_ or _TernaryLegend_ shows only the cells drawn in that colour on the map, and hovering out shows them all again. With a _VennLegend_, hovering a part of the diagram shows the cells of the colors of the circles at this place. This works for the styles that draw cells in a colour per class: _ShapeColorSizeStyle_, _CircleColorSizeWebGLStyle_ and _SquareColorCategoryWebGLStyle_. It matches the colour the style draws with against the colour of the swatch, so the two should be the same colour. Set `interactive: false` on a legend to turn it off.

A custom style can take part too: skip the cells for which `this.isHighlighted(color)` is false. Custom legends can call `this.bindHover(selection, color)` on each swatch. A legend which stands for several styles (like the _VennLegend_) overrides `highlightedStyles()` to return them, and calls `this.highlight(colors)` with the colors to show.

### Options common to all the legends

These options can be given to any legend, besides its own ones. The legends can also be customised afterwards with the `style()` function (see above).

| Option                                                                          | Type                      | Default                                                                 | Description                                                                                                                        |
| ------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `title`                                                                         | string                    | -                                                                       | The title of the legend.                                                                                                           |
| `titleFontSize`, `titleFontWeight`                                              | string                    | `'15px'`, `'500'`                                                       | The font of the title.                                                                                                             |
| `labelFontSize`                                                                 | string                    | `'14px'`                                                                | The font size of the labels.                                                                                                       |
| `labelUnitText`                                                                 | string                    | `''`                                                                    | A unit written after the labels.                                                                                                   |
| `labelFormat`                                                                   | `function(number):string` | -                                                                       | Formats the labels which are numbers.                                                                                              |
| `labelsAsHTML`                                                                  | boolean                   | `false`                                                                 | See [legend options for hosts](#legend-options-for-hosts).                                                                         |
| `interactive`                                                                   | boolean                   | `true`                                                                  | Set to `false` to turn off the [interaction with the map](#interactive-legends).                                                   |
| `className`                                                                     | string                    | -                                                                       | CSS classes added to the legend, separated by spaces. See [styling legends from a stylesheet](#styling-legends-from-a-stylesheet). |
| `id`                                                                            | string                    | -                                                                       | The id of the legend element, or of an existing element of the page to draw the legend in.                                         |
| `padding`, `font-family`, `background`, `border`, `border-radius`, `box-shadow` | string                    | `'5px'`, the font of the tooltip, `'none'`, `'0px'`, `'none'`, `'none'` | The look of the legend element. Prefer the CSS variables and classes above.                                                        |

### ColorLegend

Class: `gridviz.ColorLegend`. A color bar, for a continuous color ramp.

![](img/legends/color_legend.png)

| Option                   | Type                              | Default                                         | Description                                                                                                                        |
| ------------------------ | --------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `colorScale`             | `function(t, viewScale)`          | -                                               | The color for a value `t` of [0,1], the same function as the one of the style. It can use the [view scale](#view-scale). Required. |
| `textScale`              | `function(t, viewScale)`          | `(t) => t`                                      | The value written for a `t` of [0,1].                                                                                              |
| `ticks`                  | number                            | one for each 50 pixels of the width, at least 2 | The number of ticks.                                                                                                               |
| `tickSize`               | number                            | `6`                                             | The length of the ticks, in pixels.                                                                                                |
| `tickFormat`, `tickUnit` | `function(number):string`, string | -                                               | The format of the numbers of the ticks, and a unit written after them.                                                             |
| `fontSize`               | string                            | `labelFontSize`                                 | The font size of the labels of the ticks.                                                                                          |
| `invert`                 | boolean                           | `false`                                         | Draws the ramp from the last color to the first one.                                                                               |
| `width`                  | number or `'fill'`                | `300`                                           | The width of the bar, in pixels, or `'fill'` for the width of the element the legends are in.                                      |
| `height`                 | number                            | `15`                                            | The height of the bar, in pixels.                                                                                                  |
| `margin`                 | number                            | `5`                                             | The margin on each side of the bar, in pixels.                                                                                     |

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorLegend.html)).
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorLegendViewScale.html)) for a view scale based style.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorLegendText.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorLegendText.html)) for a legend with static text.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorLegendDiverging.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorLegendDiverging.html)) for a legend with diverging color ramp.

### ColorDiscreteLegend

Class: `gridviz.ColorDiscreteLegend`. A bar of colored classes, with the limits of the classes. [Interactive](#interactive-legends): hovering a class shows its cells.

![](img/legends/color_discrete_legend.png)

| Option     | Type                           | Default | Description                                                                                                                            |
| ---------- | ------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `colors`   | `function(viewScale):string[]` | -       | The colors of the classes. A function, which can use the [view scale](#view-scale) (for classes from quantiles for example). Required. |
| `breaks`   | `function(viewScale):number[]` | -       | The limits of the classes, one more than the colors. Required.                                                                         |
| `tickSize` | number                         | `3`     | The length of the ticks, in pixels.                                                                                                    |
| `invert`   | boolean                        | `false` | Writes the labels from the last class to the first one.                                                                                |
| `width`    | number or `'fill'`             | `300`   | The width of the bar, in pixels, or `'fill'` for the width of the element the legends are in.                                          |
| `height`   | number                         | `15`    | The height of the bar, in pixels.                                                                                                      |

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorDiscreteLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorDiscreteLegend.html)).
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorDiscreteLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorDiscreteLegendViewScale.html)) for a view scale based style.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorQuantileLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorQuantileLegendViewScale.html)) for a quantile view scale based style.

### ColorCategoryLegend

Class: `gridviz.ColorCategoryLegend`. A list of colored symbols with a label, for categories. [Interactive](#interactive-legends): hovering a category shows its cells.

![](img/legends/color_category_legend.png)

| Option        | Type                      | Default           | Description                                                                                                              |
| ------------- | ------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `colorLabel`  | array of `[color, label]` | `[['gray', '-']]` | The categories, in display order: the color and the label of each one.                                                   |
| `shape`       | `'circle'` or `'square'`  | `'circle'`        | The shape of the symbols.                                                                                                |
| `dimension`   | `{r}` or `{w, h}`         | `{r: 8}`          | The size of the symbols, in pixels: the radius of a circle, the width and height (`20` and `15` by default) of a square. |
| `strokeColor` | string                    | `'gray'`          | The color of the outline of the symbols.                                                                                 |
| `strokeWidth` | number                    | `1`               | The width of the outline of the symbols, in pixels.                                                                      |

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/colorCategoryLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/colorCategoryLegend.html)).

### OrientationLegend

Class: `gridviz.OrientationLegend`. A segment at an angle, with a label, for the orientation of a [segment style](#segment-style). `gridviz.orientationLegend(orientations, labels, opts)` makes one legend for each orientation, and returns them in an array.

![](img/legends/segment_orientation_legend.png)

| Option        | Type                                 | Default                    | Description                                                                      |
| ------------- | ------------------------------------ | -------------------------- | -------------------------------------------------------------------------------- |
| `orientation` | number                               | `0`                        | The angle of the segment, in degrees.                                            |
| `label`       | string                               | `'-'`                      | The label written beside the segment.                                            |
| `color`       | `function(resolution, z, viewScale)` | gray                       | The color of the segment.                                                        |
| `width`       | `function(resolution, z, viewScale)` | `3 * z`                    | The width of the segment, in geographical unit: the same function as the style.  |
| `length`      | `function(resolution, z, viewScale)` | the resolution of the grid | The length of the segment, in geographical unit: the same function as the style. |

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/orientationLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/orientationLegend.html)).

### SizeLegend

Class: `gridviz.SizeLegend`. One symbol of a size, with its label, for proportional symbols. A legend of several sizes is a list of them, which the functions below make. `shape: 'line'` draws a segment, to show a width (see the [segment style](#segment-style)).

![](img/legends/size_legend.png)

| Option                       | Type                                          | Default                  | Description                                                                                                                                                                                                            |
| ---------------------------- | --------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                      | `function(viewScale, cells, resolution, z)`   | -                        | The label of the symbol: a number or a text. Required.                                                                                                                                                                 |
| `size`                       | `function(viewScale, resolution, z)`          | -                        | The size of the symbol, in geographical unit. Without it, `viewScaleFun` gives the size from the label.                                                                                                                |
| `viewScaleFun`               | `function(viewScale):function(number):number` | the view scale itself    | The scale which gives the size of the symbol from its label. With a style which combines a color and a size view scale: `(viewScale) => viewScale.size`. See [view scale](#one-view-scale-for-the-color-and-the-size). |
| `shape`                      | a shape, or `'line'`                          | `'circle'`               | The shape of the symbol.                                                                                                                                                                                               |
| `fillColor`                  | string                                        | `'none'`                 | The fill color of the symbol.                                                                                                                                                                                          |
| `strokeColor`, `strokeWidth` | string, number                                | `'gray'`, `1`            | The outline of the symbol.                                                                                                                                                                                             |
| `color`, `length`            | string, `function(resolution, z, viewScale)`  | `'gray'`, the resolution | For `shape: 'line'`: the color and the length of the segment.                                                                                                                                                          |

Functions which make a list of size legends:

-   `gridviz.sizeLegend(values, size, opts)`: one legend for each value, with the size `size(value)`.
-   `gridviz.sizeLegendViewScale(value, opts)`: for a style with a view scale. `value(cell)` is the value of a cell, and there is one legend for each fraction `k` (`[0.9, 0.5, 0.2, 0.05]` by default) of the largest value of the cells in the view, with a round number as label.
-   `gridviz.sizeDiscreteLegend(breaks, sizes, opts)`: one legend for each class of a discrete style, from the largest. The `labelFormat` and `labelText` options write the labels of the classes.
-   `gridviz.sizeDiscreteViewScaleLegend(classNumber, opts)`: the same, with the limits and the sizes of `classNumber` classes taken from the view scale.

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/sizeLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/sizeLegend.html)).
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/sizeDiscreteLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/sizeDiscreteLegend.html)) for a discrete style.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/sizeLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/sizeLegendViewScale.html)) for a view scale based style.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/sizeQuantileLegendViewScale.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/sizeQuantileLegendViewScale.html)) for a quantile view scale based style.
-   See [this example](https://eurostat.github.io/gridviz/examples/legends/widthLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/widthLegend.html)) for the width of segments (`shape: 'line'`), and the ones for [a discrete style](https://eurostat.github.io/gridviz/examples/legends/widthDiscreteLegend.html), [a view scale based style](https://eurostat.github.io/gridviz/examples/legends/widthLegendViewScale.html) and [a quantile view scale based style](https://eurostat.github.io/gridviz/examples/legends/widthQuantileLegendViewScale.html).

### TernaryLegend

Class: `gridviz.TernaryLegend`. A triangle of the colors of a [ternary style](#ternary-style). [Interactive](#interactive-legends): hovering a part of the triangle shows its cells.

![](img/legends/ternary_legend.png)

| Option                             | Type                   | Default                                        | Description                                                                                                        |
| ---------------------------------- | ---------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `classifier`                       | a ternary classifier   | -                                              | The classifier of the ternary style, which gives the colors. Required.                                             |
| `topText`, `leftText`, `rightText` | string                 | `'Category 1'`, `'Category 0'`, `'Category 2'` | The names of the three categories, at the corners of the triangle.                                                 |
| `texts`                            | object                 | -                                              | The text shown in the tooltip for each part of the triangle: keys `0`, `1`, `2`, `m12`, `m02`, `m01` and `center`. |
| `tooltip`                          | the tooltip of the map | -                                              | Where the `texts` are shown: `map.tooltip`.                                                                        |
| `selectionColor`                   | string                 | `'red'`                                        | The color of the outline of the part hovered.                                                                      |
| `centerCoefficient`                | number                 | the one of the classifier                      | The size of the central part.                                                                                      |
| `width`                            | number                 | `150`                                          | The width of the triangle, in pixels.                                                                              |

-   See [this example](https://eurostat.github.io/gridviz/examples/styles/ternary_age_DE.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/styles/ternary_age_DE.html)).

### VennLegend

Class: `gridviz.VennLegend`.

![](img/legends/venn_legend.png)

A legend for the colors of a map which shows two or three variables as overlapping layers, each in its own color, blended by multiplication (see the [circle style based on web GL](#circle-color-size-webgl-style), with a `blendOperation: () => 'multiply'`). It is a Venn diagram: a circle for each variable, in its color, and the overlaps have the colors of the mix of the circles.

```javascript
// one style for each variable, with its color (see the example)
styles[0].legends = [
    new gridviz.VennLegend({
        title: 'Permanent crops',
        items: [
            { label: 'Fruit trees', color: 'rgb(0,255,255)' },
            { label: 'Olive groves', color: 'rgb(245,210,0)' },
            { label: 'Vineyards', color: 'rgb(255,20,147)' },
        ],
    }),
]
```

| Option    | Type                      | Default                 | Description                                                                                                                                                                                                            |
| --------- | ------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`   | array of `{label, color}` | -                       | The two or three variables. The label is written beside the circle (on the left, on the right and below, for the first, second and third one). The color is the one the style which draws the variable uses. Required. |
| `radius`  | number                    | `45`                    | The radius of the circles, in pixels.                                                                                                                                                                                  |
| `opacity` | number                    | `1`                     | The opacity of the circles, within [0,1].                                                                                                                                                                              |
| `blendMode` | string                  | `'multiply'`            | How the circles mix, as a CSS `mix-blend-mode`. It should match the `blendOperation` of the styles: `'multiply'` on a light map, `'plus-lighter'` (for `'lighter'`) or `'screen'` on a dark one, where multiplying gives black. |
| `styles`  | array of styles           | the styles of the layer | The styles which are highlighted when the diagram is hovered, which should be the ones which draw the variables.                                                                                                       |

The common options of the legends (`title`, `labelFontSize`, `titleFontSize`, `padding`, `className`, `interactive`...) can be used too.

The legend is [interactive](#interactive-legends), like the other ones. When the pointer is over a part of the diagram, only the cells of the colors of the circles at this place are shown on the map: the cells of one variable on a part of one circle, and the cells of all the variables of the circles which overlap on an overlap (all of them in the center, for three variables). The circles which are not involved fade in the legend. Hovering the label of a variable shows its cells. Set `interactive: false` to turn it off.

For this, the legend highlights all the styles of the layer it is in, not only the one it is added to (the others are hidden for the colors which are not highlighted). Give the `styles` option if some of the styles of the layer should not be affected.

-   See [this example](https://eurostat.github.io/gridviz/examples/legends/vennLegend.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/legends/vennLegend.html)).
-   See [these multivariate maps](https://eurostat.github.io/gridviz/examples/#Styles/Circle%20color%20size%20WebGL) ([crops](https://eurostat.github.io/gridviz/examples/test/venn/crops/index.html), forests, air pollution, climate, place of birth, residential mobility), which use it with the Eurostat boundaries.

## Leaflet

Gridviz can be used with leaflet by using the [leaflet-gridviz plugin](https://github.com/eurostat/leaflet-gridviz). For a large grid that has to keep up with the basemap while the map moves, see [drawing grid layers on the GPU](#drawing-grid-layers-on-the-gpu).

## A map inside another map

When something else moves the map (a Leaflet map, for example), these are for you. They all do nothing unless you use them.

| Member of the map                 | What it does                                                                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hoverSuspended` (option)         | A function: while it returns true, no cell is looked up under the pointer and no tooltip or rectangle is shown.                                             |
| `clearHover()`                    | Ends the hover: hides the tooltip and takes the rectangle off the map.                                                                                      |
| `setSize(w, h)`                   | Sets the size of the map and of its canvases. The canvas is cleared: the redraw is up to you.                                                               |
| `cancelRedraw()`                  | Cancels the redraw scheduled by `redraw()`, if there is one.                                                                                                |
| `getExtentGeo()`                  | The geographical envelope of the last draw.                                                                                                                 |
| `isDestroyed()`                   | Whether `destroy()` was called.                                                                                                                             |

### Drawing grid layers on the GPU

**Why use it.** Normally a map redraws a layer by running each style's code on every cell in view. On a dense grid that takes tens of milliseconds, and hundreds on a laptop, which is too slow to do on each frame of a movement. So when another map moves yours, your grid can only be redrawn now and then: during a flick or a rapid zoom it falls behind the basemap, or its canvas runs out at the edge of the view and leaves a blank strip until the map stops. With a `GPUGridRenderer`, each tile goes to the GPU once, when it comes in, and a draw only sets where the tiles are on the screen. That is cheap enough to do during the movement, so the grid fills the view and keeps up.

**When to use it.** When your map is inside another map (a Leaflet map, for example) and has a large or dense grid that people pan and zoom. You do not need it for a map that moves on its own, a small grid, or a map that rarely moves. It is opt-in: without it, a map draws as it always has.

See [this example](https://eurostat.github.io/gridviz/examples/basics/leaflet_gpu.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/leaflet_gpu.html)): a grid inside a Leaflet map. Flick the map to see the grid keep up with the basemap.

**What it draws.** `SquareColorCategoryWebGLStyle`, `SquareColorWebGLStyle` and `ShapeColorSizeStyle` (all its shapes), and `StrokeStyle` (squares and circles). Other styles, and those with a `filterColor`, go on being drawn by the map, on its canvas, which should lie over the canvas of the renderer: they get none of the benefit. Where there is no WebGL2 (`renderer.ok` is false), `attach` does nothing and the map draws by itself.

**What it costs.** Tiles take GPU memory (up to 256 MB by default, see `gpuBudgetBytes` below) and the page has one more canvas. During a movement, colour classes and circle sizes are not worked out again: that happens when the map stops, so they can change at that moment. You also have to tell the renderer where the view is, on each frame, as shown here.

```javascript
const renderer = new gridviz.GPUGridRenderer({
    // where the view is now: a point of the grid is on the screen at x * scaleX + offsetX - left, y * scaleY + offsetY - top
    getView: () => ({ width, height, left, top, scaleX, scaleY, offsetX, offsetY, z }),
    // whether the view is in the course of a movement
    isMoving: () => moving,
    // optional: the canvas has just been drawn. It covers the view and a margin on each side: put it there
    onDrawn: ({ left, top, width, height, padX, padY }) => {},
})
container.prepend(renderer.canvas) // under the canvas of the map
renderer.attach(map)

// on each frame of a movement
renderer.moved() // asks for the tiles the movement is going to need
renderer.drawNow()

// when the movement is over, or the view changes in another way
renderer.redraw()

// to go back
renderer.detach(map)
```

In version 3.3.0 only, the canvas stays hidden until you set `renderer.canvas.style.display = ''`, and a layer drawn before its info.json has come in can ask for every tile of the finest resolution: use 3.4.0 or later.

Options of the renderer: `backdrops: false` for no coarser resolution standing in during a movement where a layer's own tiles have not come in (those places stay empty until they do), and `softwareWebGL: false` to leave a browser that draws WebGL on the CPU to the map's 2D drawing, which is far faster there (`renderer.ok` is then false, and `renderer.software` true; a browser that hides the name of its renderer is taken as having a GPU).

`renderer.stats()` says what it has done: `ok`, `software`, `layers`, `tiles`, `gpuBytes`, `tilesBuilt`, `tilesBuiltWithoutScaleCells`, `standInDraws` and `largestStandInPixels`.

Other options of the host: `canDraw()` to leave out a draw of a movement, `getGlide()` for what is left of a glide in pixels, to load tiles ahead of it, and `onContextRestored(gl)`. The second parameter of the constructor can set `gpuBudgetBytes`, how much of the GPU's memory the tiles can take (256 MB by default). `renderer.drawsAll(map)` tells if everything on the map is drawn on the GPU, and `renderer.snapshot()` gives the picture on a canvas of its own, for an export to an image.

## Limit panning and zooming

See [this example](https://eurostat.github.io/gridviz/examples/basics/limits.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/limits.html)) to limit the panning and zooming, in order to prevent the user from moving toward undesired positions and zoom levels.

The map can be dragged, zoomed with the wheel or double-clicked; on a touch screen, drag, pinch or double-tap it.
Opt in to `keyboardNavigation` for arrow-key panning and plus/minus zooming while the canvas is focused. A keyboard action calls the map's zoom callbacks with the keyboard event. With `touchInertia`, a flick's glide is a separate pan: the zoom start and end callbacks also run for it. A new gesture, `setView()` or `setZoom()` interrupts it.

```javascript
map.setZoomExtent([200, 3000]) // the smallest and the largest zoom level
map.setViewExtent([2500000, 1300000, 6500000, 5300000]) // what can be seen: xMin, yMin, xMax, yMax
```

There are two ways to limit the position, both given as an array _[xMin, yMin, xMax, yMax]_:

-   _viewExtent_ applies to the borders of the view: what is outside can not be seen. Where the view is larger than this extent (zoomed out, or on a large screen), it is centered on it: take a _zoomExtent_ which suits the extent if this must not happen.
-   _centerExtent_ applies to the center of the map: the map can be panned until its center reaches the limit, and what can be seen beyond the limit depends on the zoom.

These limits apply to the user's gestures and the zoom buttons. _setView()_ and _setZoom()_ do not apply them, so the application can place the view anywhere: the next gesture brings it back within the limits, and `map.geoCanvas.constrainView()` does it at once.

## Mixed resolution grids

![mixed resolution grid](img/mixedresolution.png)

A mixed-resolution grid is a grid which contains cells with different sizes.

-   See [this example](https://eurostat.github.io/gridviz/examples/basics/mixed_resolution.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/mixed_resolution.html)).
-   See [this other example](https://eurostat.github.io/gridviz/examples/basics/mixed_resolution_BE.html) ([code](https://github.com/eurostat/gridviz/blob/master/examples/basics/mixed_resolution_BE.html)).

Note that most pre-defined styles of GridViz may not apply for mixed-resolution grids. [Custom styles](#custom-styles) can be defined.

## Alright?

Anything unclear or missing? Feel free to [ask](https://github.com/eurostat/gridviz/issues/new) !
