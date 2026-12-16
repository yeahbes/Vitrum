# Vitrum

[**在线体验**](https://vitrum.yeahbes.chatgpt.site/) · [English](README.md) · [MIT 许可证](LICENSE) · [光学设计笔记](docs/optics.zh-CN.md)

Vitrum 是一个基于 Canvas 2D 的原生 HTML 玻璃按钮。拖动背景文字穿过按钮时，笔画会在边缘弯曲、分色，离开时恢复原形。按钮自身的文字与图标始终清晰。

![滚动文字穿过玻璃按钮，右侧可调整五项光学参数](docs/playground.png)

## 运行实验室

项目使用浏览器原生 ES 模块，无需构建或安装运行时依赖。用 Python 3 启动本地 HTTP 服务。

```sh
git clone https://github.com/yeahbes/Vitrum.git
cd Vitrum
python3 -m http.server 4178 --bind 127.0.0.1
```

打开[本地实验室](http://127.0.0.1:4178/)，在 **Type** 中点击 Pause，把一个字母拖到镜片边缘。切到 **Grid** 观察直线如何弯曲，或切到 **Silk** 查看色散。月亮按钮切换深浅色。**Copy config** 复制 JSON 参数，**Get code** 生成带当前参数的条纹示例。

| 本地示例 | 操作与原理 | 源码 |
| --- | --- | --- |
| [静态条纹](http://127.0.0.1:4178/example.html) | 点击按钮换色，调整窗口大小时重新计算采样位置。 | [example.html](example.html) |
| [动态文字](http://127.0.0.1:4178/examples/motion.html) | 点击暂停或继续，帧与帧之间复用采样位置。 | [motion.html](examples/motion.html) |

## 接入按钮

把 [button.js](src/button.js) 和 [button.css](src/button.css) 放入 HTML 文件旁的 src 目录。按钮会自动居中于已定位的父容器。以下示例每次点击都会改变折射强度。

```html
<!doctype html>
<link rel="stylesheet" href="./src/button.css">
<div style="position:relative;width:300px">
  <canvas id="bg" width="300" height="150" style="display:block"></canvas>
  <button type="button" class="vitrum">
    <canvas aria-hidden="true"></canvas>Vitrum
  </button>
</div>
<script type="module">
  import { installGlass } from './src/button.js'
  const source = document.querySelector('#bg')
  const ctx = source.getContext('2d')
  ctx.fillStyle = '#e7efff'
  ctx.fillRect(0, 0, 300, 150)
  ctx.fillStyle = '#78a3de'
  for (let x = 0; x < 300; x += 16) ctx.fillRect(x, 0, 3, 150)

  const button = document.querySelector('.vitrum')
  const lens = installGlass(button, { source, settings: { dispersion: 0.6 } })
  button.onclick = () => lens.update({ refraction: Math.random() * 0.8 })
</script>
```

## API

`installGlass(button, { source, settings })` 返回透镜控制器。可选的 `settings` 会覆盖默认配置 `original` 中对应的参数。每个按钮需要独立的内部画布。给父容器添加 `vitrum-night` 类即可切换深色样式。

| 方法 | 调用时机 |
| --- | --- |
| `lens.refresh()` | 底图像素更新，尺寸和相对位置保持不变时，每帧绘制后调用。 |
| `lens.render()` | 底图尺寸或与按钮的相对位置变化时调用。按钮自身尺寸由 ResizeObserver 监听。 |
| `lens.update({ shine: 0.5 })` | 合并部分参数并重绘。导入默认配置后调用 `lens.update(original)` 即可复位。 |
| `lens.destroy()` | 卸载组件前断开监听和指针事件。外部动画循环需自行停止。 |

### 光学参数

| 参数 | 原值 | 调节范围 | 作用 |
| --- | ---: | ---: | --- |
| refraction | 0.39 | 0–0.85 | 最大弯曲偏移与半径之比 |
| thickness | 0.22 | 0.05–0.50 | 偏移峰值所在深度 |
| magnification | 1.00 | 0–2 | 中部横向 0.22、纵向 0.33 两项位移的共同倍率 |
| dispersion | 0.60 | 0–1 | 分通道采样与中性采样的混合权重 |
| shine | 0.72 | 0–1 | 曲面边缘静态高光强度 |

[渲染器](src/button.js) 以两倍 CSS 尺寸缓存采样位置。红绿蓝三通道的弯曲偏移倍率分别为 0.93、1 和 1.07。指针高光和按压动画由 CSS 控制。详见[光学设计笔记](docs/optics.zh-CN.md)。

## 使用限制

- 底图必须是不透明、完整覆盖按钮且可读取像素的画布。DOM 文本和 CSS 背景不会自动进入镜片。跨域图片需要允许 Canvas 读取像素的 CORS 配置。
- 按钮宽度应大于高度。避免给父容器和底图应用变换，实际使用时请检查标签与背景的对比度。
- 系统启用减少动态效果时，示例默认暂停。在支持减少透明度偏好的浏览器中，按钮会隐藏透镜画布。

## 测试与贡献

保持本地服务运行。在已安装 Node.js 20 以上版本、npm 和 Google Chrome 的环境中，另开终端运行 `npm ci`，然后运行 `npm test`。测试覆盖桌面和移动视口、深浅色、交互、独立示例以及逐帧刷新与完整重绘的一致性。可用环境变量 `URL` 指定另一实验室地址。

欢迎提交改进。涉及渲染问题时，请附浏览器、视口大小、预设及截图或复现步骤。项目采用 [MIT 许可证](LICENSE)。
