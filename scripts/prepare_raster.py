"""Create a bounded nearest-neighbor display preview without modifying the source."""
from pathlib import Path
import json
import xml.etree.ElementTree as ET
from PIL import ImageColor
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.transform import from_bounds
from PIL import Image

root = Path(__file__).resolve().parents[1]
output = root / 'public/data'
output.mkdir(parents=True, exist_ok=True)
source = root / 'data/prediction_result_20260425_3_onlyGrass_final.tif'
palette = {int(e.attrib['value']): dict(code=int(e.attrib['value']), label=e.attrib['label'], color=e.attrib['color'], alpha=int(e.attrib.get('alpha',255))) for e in ET.parse(root / 'data/symbleEA.qml').findall('.//paletteEntry')}
with rasterio.open(source) as ds:
    bounds = transform_bounds(ds.crs, 'EPSG:3857', *ds.bounds)
    width = 4096
    height = round(width * (bounds[3] - bounds[1]) / (bounds[2] - bounds[0]))
    preview = np.full((height, width), ds.nodata, dtype=np.int32)
    reproject(rasterio.band(ds, 1), preview, src_transform=ds.transform,
              src_crs=ds.crs, dst_transform=from_bounds(*bounds, width, height),
              dst_crs='EPSG:3857', src_nodata=ds.nodata, dst_nodata=ds.nodata,
              resampling=Resampling.nearest, warp_mem_limit=64, num_threads=1)
    rgba = np.zeros((height, width, 4), dtype=np.uint8)
    for code in np.unique(preview):
        if code == ds.nodata:
            continue
        if int(code) not in palette:
            raise ValueError(f'Missing QGIS palette entry for {code}')
        entry = palette[int(code)]
        rgba[preview == code] = [*ImageColor.getrgb(entry['color']), entry['alpha']]
    Image.fromarray(rgba).save(output / 'classification.png')
    metadata = dict(source=source.name, crs=str(ds.crs), width=ds.width, height=ds.height,
                    resolution_degrees=list(ds.res), bounds=list(ds.bounds), nodata=ds.nodata,
                    display_crs='EPSG:3857', display_size=[width,height], resampling='nearest',
                    palette=list(palette.values()), style='symbleEA.qml',
                    mapping_status='Labels and colors taken verbatim from QGIS symbleEA.qml', license='Not supplied',
                    observation_period='Not supplied; filename date is not an observation period')
    (output / 'classification.json').write_text(json.dumps(metadata, indent=2))
    print(json.dumps(metadata))
