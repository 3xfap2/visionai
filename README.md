# VisionAI 🔍

Real-time детекция объектов прямо в браузере — без сервера, без API-ключей.

## Фичи

- 📷 **Webcam** — детекция объектов в реальном времени через веб-камеру
- 🖼️ **Image** — загрузи любое фото и получи анализ
- 🎨 **Bounding boxes** с цветовой кодировкой по классам
- 📊 **Статистика**: FPS, количество объектов, история детекций
- ⚡ **Работает в браузере** — TensorFlow.js + COCO-SSD (80+ классов)

## Стек

- **React 18** + TypeScript + Vite
- **TensorFlow.js** + COCO-SSD (MobileNet v2)
- **TailwindCSS** + Framer Motion
- Нет бэкенда, нет API-ключей

## Запуск

```bash
npm install
npm run dev
```

Открой http://localhost:5173

## Классы объектов

COCO-SSD определяет 80 классов: person, car, bicycle, cat, dog, laptop, phone, chair, bottle и другие.

## Скриншоты

> Webcam mode с real-time bounding boxes и панелью статистики
