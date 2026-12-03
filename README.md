# EGDO 本地预览

依赖 Node.js，以及装有 Rasterio、NumPy 和 Pillow 的 Python 环境。将项目 GeoTIFF 与 QGIS 样式 `symbleEA.qml` 放在 `data/`，然后在项目根目录运行：

```sh
/opt/miniconda3/bin/python scripts/prepare_raster.py
npm run dev
```

打开 http://localhost:5173/#explore 。如使用其他 Python 环境，使用该环境运行准备脚本，并通过 `EGDO_PYTHON` 指定服务端查询使用的 Python 路径。

准备脚本将最近邻重采样后的显示图与元数据写入 `public/data/`，页面直接静态读取，因此同一份文件也可部署到 GitHub Pages。地图图例沿用 QGIS 样式中的类名和颜色；点击地图在浏览器内按显示预览查表，分辨率约 3 km，不依赖 Python 服务。原始 TIFF 仍只保存在本地 `data/`，不进入版本库。

部署到 GitHub Pages：推送仓库后，在 Settings → Pages 选择 Deploy from a branch、分支 `main`、目录 `/ (root)`，站点地址为 `https://<用户名>.github.io/<仓库名>/`。

底图默认使用 Natural Earth。如需符合中国版图审图要求，在 `src/main.js` 顶部的 `TIANDITU_TK` 填入天地图 tk（控制台绑定部署域名），页面会自动切换为天地图矢量底图与注记层；留空则保持 Natural Earth。
