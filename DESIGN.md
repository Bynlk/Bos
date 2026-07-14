# Bos Design System

## Direction

Bos 使用深海蓝背景、冷色透明材质和少量虹彩边缘。场景应同时包含细密纹理、锐利色带和柔和光场，让折射有可见参照。系统外壳有液态感，应用正文保持清晰稳定。

## Materials

- `liquid-shell`: Dock、启动器、Spotlight、控制中心、上下文菜单。使用 SVG displacement、RGB 轻微分离、动态镜面高光、低透明底色和按压形变。
- `liquid-chrome`: 菜单栏与窗口标题栏。折射强度较低，避免持续干扰。
- `stable-content`: 应用正文。使用接近实体的半透明底色，不施加位移滤镜。
- `fallback-glass`: 不支持 SVG backdrop filter、移动端或减少动态模式。使用 blur、saturate、边缘高光和多层阴影。

## Color

- Scene ink: `#050b18`
- Scene blue: `#0b2d69`
- Electric cyan: `#4ad8ff`
- Iris: `#8b75ff`
- Coral: `#ff7fbb`
- Light glass fill: `rgba(223, 238, 255, 0.16)`
- Dark glass fill: `rgba(8, 18, 36, 0.24)`
- Primary light-surface text: `#10233d`
- Chrome text: `rgba(255, 255, 255, 0.94)`

## Typography

System UI uses the SF Pro and Segoe UI variable stack already present. Chrome labels remain 11–14px. Application body text remains user-adjustable. Tabular time uses the display stack with restrained negative tracking.

## Shape and Depth

Large floating shells use 28–34px radii; compact controls use 10–18px. Every liquid shell has a bright incident-light rim, a darker opposite rim, internal caustic glow and ambient shadow. Static full-width white top lines are not used as the primary highlight.

## Motion

Pointer movement updates local light coordinates at most once per animation frame. Pressed shells compress vertically and widen slightly for 120–180ms. Reduced-motion disables ambient wallpaper drift and deformation while preserving direct state transitions.

## Responsive

Desktop enables full displacement on priority shells. Under 768px, only the Dock and temporary overlays retain lightweight liquid treatment; full-screen application windows use stable surfaces. Coarse pointers do not run continuous pointer tracking.
