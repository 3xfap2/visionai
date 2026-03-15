# VisionAI 🔍

Real-time детекция объектов прямо в браузере — без сервера, без API-ключей, без установки чего-либо лишнего.

## Что это?

Веб-приложение, которое запускает нейросеть **COCO-SSD** прямо у тебя в браузере через TensorFlow.js. Модель весит ~8 MB, загружается один раз и дальше работает полностью локально — ничего не отправляется на сервер.

Умеет определять **80 классов объектов** в реальном времени: люди, машины, животные, мебель, электроника и т.д.

## Возможности

- 📷 **Webcam-режим** — детекция 15-30 FPS в реальном времени
- 🖼️ **Image-режим** — drag & drop любого фото, мгновенный анализ
- 🎨 **Bounding boxes** — цветные рамки с уголками, уникальный цвет для каждого класса
- 📊 **Статистика** — FPS, количество объектов на кадре, история последних детекций
- ⚡ **Offline-ready** — после первой загрузки работает без интернета

## Стек

| Технология | Зачем |
|---|---|
| React 18 + TypeScript | UI |
| TensorFlow.js 4.x | Запуск нейросети в браузере (WebGL) |
| COCO-SSD MobileNet v2 | Быстрая модель, 80 классов |
| TailwindCSS + Framer Motion | Стили и анимации |
| Vite | Сборка |

## Как работает

1. `@tensorflow/tfjs` инициализирует WebGL-бэкенд
2. `@tensorflow-models/coco-ssd` загружает веса модели
3. Каждый кадр с вебкамеры передаётся в `model.detect(videoElement)`
4. Результат `{class, score, bbox}` рисуется на `<canvas>` поверх видео
5. Статистика обновляется раз в секунду

## Запуск

```bash
npm install
npm run dev
# → http://localhost:5173
```

## 80 классов объектов

`person` `bicycle` `car` `motorcycle` `airplane` `bus` `train` `truck` `boat` `cat` `dog` `horse` `sheep` `cow` `elephant` `bear` `zebra` `giraffe` `backpack` `umbrella` `bottle` `laptop` `mouse` `keyboard` `phone` `chair` `couch` `bed` `tv` `clock` и ещё 50+
