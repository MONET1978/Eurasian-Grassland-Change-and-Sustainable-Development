# EGDO 本地预览

依赖 Node.js，以及装有 Rasterio、NumPy 和 Pillow 的 Python 环境。将项目 GeoTIFF 与 QGIS 样式 `symbleEA.qml` 放在 `data/`，然后在项目根目录运行：

```sh
/opt/miniconda3/bin/python scripts/prepare_raster.py
npm run dev
```

打开 http://localhost:5173/#explore 。如使用其他 Python 环境，使用该环境运行准备脚本，并通过 `EGDO_PYTHON` 指定服务端查询使用的 Python 路径。

准备脚本将最近邻重采样后的显示图和元数据写入 `.local/`。地图图例沿用 QGIS 样式中的类名和颜色，点击地图读取 TIFF 原始像元。数据及显示衍生文件仅用于本地预览。
