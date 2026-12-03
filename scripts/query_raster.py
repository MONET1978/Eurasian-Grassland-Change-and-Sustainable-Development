"""Read one original raster pixel at a WGS84 longitude/latitude."""
import json
import sys
from pathlib import Path
import rasterio
from rasterio.windows import Window
lon, lat = map(float, sys.argv[1:3])
with rasterio.open(Path(__file__).resolve().parents[1] / 'data/prediction_result_20260425_3_onlyGrass_final.tif') as ds:
    row, col = ds.index(lon, lat)
    if not (0 <= row < ds.height and 0 <= col < ds.width):
        print(json.dumps({'code': None, 'status': 'outside_extent'}))
    else:
        value = int(ds.read(1, window=Window(col, row, 1, 1))[0, 0])
        print(json.dumps({'code': None if value == ds.nodata else value,
                          'status': 'nodata' if value == ds.nodata else 'model_estimate',
                          'row': row, 'col': col}))
