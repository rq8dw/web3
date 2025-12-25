// Модуль рисования координатной плоскости и работы с точками
// Использование:
//   import { initCanvas, setR } from './canvas.js';
//   const canvas = document.getElementById('graphCanvas');
//   initCanvas(canvas); // привяжет обработчики и сразу отрисует
//   setR(2); // смена R и перерисовка

const canvasSize = 400;
const lineWidth = 2;
const textMargin = 9;
const mainColor = '#857466';
const center = canvasSize / 2;
const gridCellsPerRadius = 2;

// Хранилище точек в логических координатах (x, y)
const points = []; // { x: number, y: number, t: timestamp }

let currentR = 1;
let ctxRef = null;
let canvasRef = null;

function setupCanvas(ctx) {
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    return ctx;
}

function drawGrid(ctx, scale) {
    ctx.strokeStyle = 'rgba(133, 116, 102, 0.5)';
    ctx.lineWidth = 1;
    const step = scale / gridCellsPerRadius;
    for (let i = 0; i <= canvasSize; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvasSize);
        ctx.stroke();
    }
    for (let j = 0; j <= canvasSize; j += step) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvasSize, j);
        ctx.stroke();
    }
}

function drawAxisLabels(ctx, r, scale) {
    if (!r || r === 0) return;
    let xLabel;
    let yLabel;
    const rAbs = Math.abs(r);
    const steps = [
        {value: -1, label: '-R'},
        {value: -0.5, label: '-R/2'},
        {value: 0.5, label: 'R/2'},
        {value: 1, label: 'R'}
    ];
    const tickLength = 6;
    ctx.fillStyle = mainColor;
    for (const element of steps) {
        const step = element;
        const xValue = center + step.value * scale * rAbs;
        xLabel = (step.value * r).toString();
        ctx.fillText(xLabel, xValue, center + textMargin * 1.5);
        ctx.beginPath();
        ctx.moveTo(xValue, center - tickLength / 2);
        ctx.lineTo(xValue, center + tickLength / 2);
        ctx.closePath();
        ctx.stroke();
    }
    for (const element of steps) {
        const step = element;
        const yValue = center - step.value * scale * rAbs;
        yLabel = (step.value * r).toString();
        ctx.fillText(yLabel, center - textMargin * 1.5, yValue);
        ctx.beginPath();
        ctx.moveTo(center - tickLength / 2, yValue);
        ctx.lineTo(center + tickLength / 2, yValue);
        ctx.closePath();
        ctx.stroke();
    }
}

function drawAxeOnCoordinatePlane(ctx, fromX, fromY, toX, toY) {
    const lengthOfHead = 10;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    const thirtyDegreeAngle = Math.PI / 6;
    const xForLeftPointer = toX - lengthOfHead * Math.cos(angle - thirtyDegreeAngle);
    const yForLeftPointer = toY - lengthOfHead * Math.sin(angle - thirtyDegreeAngle);
    ctx.lineTo(xForLeftPointer, yForLeftPointer);
    ctx.moveTo(toX, toY);
    const xForRightPointer = toX - lengthOfHead * Math.cos(angle + thirtyDegreeAngle);
    const yForRightPointer = toY - lengthOfHead * Math.sin(angle + thirtyDegreeAngle);
    ctx.lineTo(xForRightPointer, yForRightPointer);
    ctx.stroke();
}

function drawCoordinatePlane(ctx, r, scale) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = mainColor;
    drawAxeOnCoordinatePlane(ctx, 0, center, canvasSize, center);
    drawAxeOnCoordinatePlane(ctx, center, canvasSize, center, 0);
    drawAxisLabels(ctx, r, scale);
}

function convertIntoCanvasCoordinates(x, y, scale) {
    return [center + x * scale, center - y * scale];
}

function drawShapes(ctx, r, scale) {
    if (!r || r === 0) return;
    const rForDrawing = Math.abs(r);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = 'rgba(133, 116, 102, 0.3)';
    ctx.fillStyle = 'rgba(227, 237, 250, 0.6)';
    
    // 1. Сектор круга во втором квадранте (верхний левый)
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, rForDrawing * scale, Math.PI, 3*Math.PI/2, false);
    ctx.lineTo(center, center);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 2. Прямоугольник в первом квадранте (верхний правый): от (0,0) до (R, R/2)
    ctx.beginPath();
    ctx.moveTo(center, center);
    let [rectX1, rectY1] = convertIntoCanvasCoordinates(rForDrawing, 0, scale);
    ctx.lineTo(rectX1, rectY1);
    let [rectX2, rectY2] = convertIntoCanvasCoordinates(rForDrawing, rForDrawing / 2, scale);
    ctx.lineTo(rectX2, rectY2);
    let [rectX3, rectY3] = convertIntoCanvasCoordinates(0, rForDrawing / 2, scale);
    ctx.lineTo(rectX3, rectY3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 3. Треугольник в третьем квадранте (нижний левый): от (0,0) до (-R/2, 0) и (0, -R/2)
    ctx.beginPath();
    ctx.moveTo(center, center);
    let [triX1, triY1] = convertIntoCanvasCoordinates(-rForDrawing / 2, 0, scale);
    ctx.lineTo(triX1, triY1);
    let [triX2, triY2] = convertIntoCanvasCoordinates(0, -rForDrawing / 2, scale);
    ctx.lineTo(triX2, triY2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawPointOnCoordinatePlane(ctx, x, y, wasThereHit, scale) {
    if (wasThereHit) {
        ctx.fillStyle = '#C0E6B1';
    } else {
        ctx.fillStyle = '#D14545';
    }
    ctx.beginPath();
    let [newX, newY] = convertIntoCanvasCoordinates(x, y, scale);
    ctx.arc(newX, newY, 4, 0, 2*Math.PI);
    ctx.closePath();
    ctx.fill();
}

// Проверка попадания точки (x,y) в область, определённую текущим R
function pointInArea(x, y, R) {
    if (!R || R === 0) return false;
    // 1) Сектор в II квадранте (x <= 0, y >= 0) радиус R
    if (x <= 0 && y >= 0 && (x * x + y * y) <= (R * R)) return true;
    // 2) Прямоугольник в I квадранте: 0 <= x <= R, 0 <= y <= R/2
    if (x >= 0 && y >= 0 && x <= R && y <= R / 2) return true;
    // 3) Треугольник в III квадранте: x <= 0, y <= 0, и y >= -x - R/2
    if (x <= 0 && y <= 0 && y >= -x - R / 2) return true;
    return false;
}

// Рисует все сохранённые точки (не фильтрует по R — все точки видимы)
function drawAllPoints(ctx, r, scale) {
    for (const p of points) {
        const hit = pointInArea(p.x, p.y, r);
        drawPointOnCoordinatePlane(ctx, p.x, p.y, hit, scale);
    }
}

function redraw(r, ctx) {
    if (!ctx) return;
    setupCanvas(ctx);
    ctx.clearRect(0, 0, canvasSize, canvasSize);
    const rForScale = r ? Math.abs(r) : 1;
    const scale = (canvasSize / 2) / (rForScale * gridCellsPerRadius);
    drawGrid(ctx, scale);
    drawCoordinatePlane(ctx, r, scale);
    drawShapes(ctx, r, scale);
    drawAllPoints(ctx, r, scale);
}

// Добавить точку в логических координатах
function addPoint(x, y) {
    points.push({ x: roundTo(x, 3), y: roundTo(y, 3), t: Date.now() });
}

// Вспомогательная функция округления
function roundTo(v, digits) {
    const p = Math.pow(10, digits || 2);
    return Math.round(v * p) / p;
}

// Инициализация: привязать canvas (HTMLElement) и обработчик клика
function initCanvas(canvas) {
    if (!canvas) throw new Error('canvas element required');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    canvasRef = canvas;
    const ctx = canvas.getContext('2d');
    ctxRef = ctx;
    setupCanvas(ctx);
    // Обработчик клика: корректное получение позиции относительно canvas
    canvas.addEventListener('click', (evt) => {
        if (!ctxRef) return;
        const rect = canvas.getBoundingClientRect();
        const clickX = evt.clientX - rect.left;
        const clickY = evt.clientY - rect.top;
        // Вычисляем scale в текущем состоянии (чтобы конвертация была согласована с отрисовкой)
        const rForScale = currentR ? Math.abs(currentR) : 1;
        const scale = (canvasSize / 2) / (rForScale * gridCellsPerRadius);
        // Конвертация в логические координаты
        const logicalX = (clickX - center) / scale;
        const logicalY = (center - clickY) / scale;
        addPoint(logicalX, logicalY);
        // Перерисовать (все точки будут видны; цвет зависит от попадания при текущем R)
        redraw(currentR, ctxRef);
    });
    // Первичная отрисовка
    redraw(currentR, ctxRef);
}

// Функция для смены R и перерисовки
function setR(newR) {
    currentR = Number(newR) || 0;
    if (ctxRef) {
        redraw(currentR, ctxRef);
    }
}

// Экспортируем интерфейс
export { initCanvas, setR, drawPointOnCoordinatePlane, redraw, center, canvasSize, points };