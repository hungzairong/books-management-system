# 害羞幽靈（Boo）設計

## 概述

這個設計是根據經典馬力歐系列遊戲中的害羞幽靈（Boo）角色創建的。Boo 是一個白色的幽靈角色，具有獨特的外觀和表情特徵。

## 設計特徵

### 1. 身體形狀
- **梨形身體**：頂部較寬、底部略微收窄的淚滴狀
- **柔和邊緣**：使用圓潤的邊界，營造幽靈的飄逸感
- **半透明效果**：通過漸層和陰影創造立體感

### 2. 臉部特徵

#### 眼睛
- **黑色橢圓形**：兩隻小而黑的橢圓形眼睛
- **位置**：位於身體上半部的中央，彼此靠近
- **表情**：略微向下傾斜，營造「害羞」或「狡黠」的表情
- **動畫**：輕微的轉動動畫，增加生動感

#### 嘴巴
- **張開的大嘴**：寬闊的開口，內部深色
- **尖銳獠牙**：上下兩排都露出尖銳的白色獠牙
- **陰影效果**：內部陰影增強深度感

#### 舌頭
- **亮粉色**：長而粗的亮粉色舌頭
- **位置**：從嘴巴中伸出，向下垂落
- **形狀**：舌尖略微捲曲
- **動畫**：輕微的擺動動畫

### 3. 手臂
- **小巧短臂**：圓潤的短臂從身體兩側伸出
- **位置**：大約在身體的中部偏下
- **樣式**：柔和的白色，與身體融為一體

### 4. 底部效果
- **波浪狀底部**：自然的波浪形狀，模擬幽靈的飄逸
- **模糊效果**：使用 blur 濾鏡創造柔和的邊緣

## 動畫效果

### 1. 飄浮動畫
```scss
@keyframes booFloat {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  25% {
    transform: translateY(-8px) rotate(1deg);
  }
  50% {
    transform: translateY(-15px) rotate(0deg);
  }
  75% {
    transform: translateY(-8px) rotate(-1deg);
  }
}
```

### 2. 害羞表情動畫
```scss
@keyframes booShy {
  0%, 100% {
    transform: translateX(-50%) rotate(-3deg);
  }
  50% {
    transform: translateX(-50%) rotate(-5deg);
  }
}
```

### 3. 舌頭擺動動畫
```scss
@keyframes booTongue {
  0%, 100% {
    transform: translateX(-50%) scaleY(1) rotate(0deg);
  }
  25% {
    transform: translateX(-50%) scaleY(1.1) rotate(1deg);
  }
  50% {
    transform: translateX(-50%) scaleY(1.2) rotate(0deg);
  }
  75% {
    transform: translateX(-50%) scaleY(1.05) rotate(-1deg);
  }
}
```

## 使用方式

### 基本使用
```jsx
import BooGhost from './components/BooGhost';

function App() {
  return (
    <div>
      <BooGhost />
    </div>
  );
}
```

### 自定義樣式
```jsx
<BooGhost 
  className="custom-ghost"
  style={{
    transform: 'scale(1.5)',
    animationDelay: '2s'
  }}
/>
```

### 多個鬼魂
```jsx
{[...Array(5)].map((_, i) => (
  <BooGhost 
    key={i}
    style={{
      animationDelay: `${i * 0.5}s`,
      animationDuration: `${8 + i * 2}s`
    }}
  />
))}
```

## 技術實現

### CSS 技術
- **CSS Grid/Flexbox**：用於布局
- **CSS Gradients**：創建漸層效果
- **CSS Animations**：實現動畫效果
- **CSS Filters**：應用模糊效果
- **CSS Transforms**：實現變形和旋轉

### React 組件
- **函數式組件**：使用 React Hooks
- **Props 傳遞**：支持自定義樣式和類名
- **條件渲染**：根據需要顯示不同狀態

## 響應式設計

設計支持多種屏幕尺寸：
- **桌面端**：完整動畫和效果
- **平板端**：適中的縮放和簡化動畫
- **手機端**：簡化的布局和動畫

## 性能優化

- **CSS 動畫**：使用 GPU 加速的 transform 屬性
- **組件化**：可重用的組件設計
- **條件渲染**：避免不必要的渲染
- **動畫優化**：使用 will-change 屬性提示瀏覽器

## 瀏覽器兼容性

- **現代瀏覽器**：Chrome, Firefox, Safari, Edge
- **CSS 特性**：支持 CSS Grid, Flexbox, Animations
- **降級方案**：在不支持的瀏覽器中顯示靜態版本

## 未來改進

1. **更多表情**：添加不同的表情狀態
2. **互動效果**：滑鼠懸停和點擊效果
3. **音效**：配合動畫的音效
4. **主題支持**：支持不同的顏色主題
5. **3D 效果**：使用 CSS 3D transforms 