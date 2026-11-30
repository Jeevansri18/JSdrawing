
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const shape = document.getElementById("shape");
const color = document.getElementById("color");
const size = document.getElementById("size");

const sizeValue = document.getElementById("sizeValue");

let drawing = false;
let startX = 0;
let startY = 0;
let points = [];
let history = [];
let originalImage = null;
let erasing = false;

// Canvas settings
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.lineWidth = 3;
ctx.strokeStyle = color.value;

// Get mouse position
function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (e.clientX - rect.left) * canvas.width / rect.width,
        y: (e.clientY - rect.top) * canvas.height / rect.height
    };
}

// Draw polygon
function polygon(points) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }

    ctx.closePath();
    ctx.stroke();
}

// Draw selected shape
function drawShape(x1, y1, x2, y2) {

    const width = x2 - x1;
    const height = y2 - y1;

    ctx.beginPath();

    switch (shape.value) {

        case "line":
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            break;

        case "rectangle":
            ctx.strokeRect(x1, y1, width, height);
            break;

        case "square":
            const side = Math.max(Math.abs(width), Math.abs(height));
            ctx.strokeRect(x1, y1,
                Math.sign(width || 1) * side,
                Math.sign(height || 1) * side);
            break;

        case "circle":
            const radius = Math.sqrt(width * width + height * height);
            ctx.arc(x1, y1, radius, 0, Math.PI * 2);
            ctx.stroke();
            break;

        case "triangle":
            polygon([
                {x: x1 + width / 2, y: y1},
                {x: x1, y: y2},
                {x: x2, y: y2}
            ]);
            break;

        case "diamond":
            polygon([
                {x: x1 + width / 2, y: y1},
                {x: x2, y: y1 + height / 2},
                {x: x1 + width / 2, y: y2},
                {x: x1, y: y1 + height / 2}
            ]);
            break;

        case "pentagon":
            drawRegularPolygon(x1, y1, x2, y2, 5);
            break;

        case "hexagon":
            drawRegularPolygon(x1, y1, x2, y2, 6);
            break;

        case "star":
            drawStar(x1, y1, x2, y2);
            break;

        case "oval":
            ctx.ellipse(
                (x1 + x2) / 2,
                (y1 + y2) / 2,
                Math.abs(width) / 2,
                Math.abs(height) / 2,
                0, 0, Math.PI * 2
            );
            ctx.stroke();
            break;

        case "arrow":
            drawArrow(x1, y1, x2, y2);
            break;

        case "heart":
            drawHeart(x1, y1, x2, y2);
            break;
    }
}

// Draw pentagon and hexagon
function drawRegularPolygon(x1, y1, x2, y2, sides) {

    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const radius = Math.min(
        Math.abs(x2 - x1),
        Math.abs(y2 - y1)
    ) / 2;

    ctx.beginPath();

    for (let i = 0; i < sides; i++) {
        const angle = (i * 2 * Math.PI / sides) - Math.PI / 2;

        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();
    ctx.stroke();
}

// Draw star
function drawStar(x1, y1, x2, y2) {

    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;

    const outer = Math.min(
        Math.abs(x2 - x1),
        Math.abs(y2 - y1)
    ) / 2;

    const inner = outer / 2;

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {

        const radius = i % 2 === 0 ? outer : inner;
        const angle = i * Math.PI / 5 - Math.PI / 2;

        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();
    ctx.stroke();
}

// Draw arrow
function drawArrow(x1, y1, x2, y2) {

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 15;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);

    ctx.moveTo(
        x2 - head * Math.cos(angle - Math.PI / 6),
        y2 - head * Math.sin(angle - Math.PI / 6)
    );

    ctx.lineTo(x2, y2);

    ctx.lineTo(
        x2 - head * Math.cos(angle + Math.PI / 6),
        y2 - head * Math.sin(angle + Math.PI / 6)
    );

    ctx.stroke();
}

// Draw heart
function drawHeart(x1, y1, x2, y2) {

    const width = x2 - x1;
    const height = y2 - y1;

    ctx.save();

    ctx.translate(x1, y1);
    ctx.scale(width / 100, height / 100);

    ctx.beginPath();
    ctx.moveTo(50, 90);
    ctx.bezierCurveTo(0, 55, 0, 20, 25, 15);
    ctx.bezierCurveTo(40, 10, 50, 25, 50, 30);
    ctx.bezierCurveTo(60, 10, 85, 10, 95, 30);
    ctx.bezierCurveTo(110, 55, 75, 80, 50, 90);

    ctx.stroke();
    ctx.restore();
}

// Mouse down event
canvas.addEventListener("pointerdown", function(e) {

    drawing = true;

    const pos = getPosition(e);

    startX = pos.x;
    startY = pos.y;

    points = [{x: startX, y: startY}];

    history.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    originalImage = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    canvas.setPointerCapture(e.pointerId);

});

// Mouse move event
canvas.addEventListener("pointermove", function(e) {

    if (!drawing) return;

    const pos = getPosition(e);

    if (shape.value === "freehand" || erasing) {

        points.push(pos);

        ctx.beginPath();
        ctx.moveTo(
            points[points.length - 2].x,
            points[points.length - 2].y
        );

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

    } else {

        ctx.putImageData(originalImage, 0, 0);

        drawShape(startX, startY, pos.x, pos.y);
    }

});

// Mouse up event
function stopDrawing() {

    if (!drawing) return;

    drawing = false;
    originalImage = null;
    points = [];
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// Change drawing color
color.addEventListener("input", function() {
    ctx.strokeStyle = color.value;
    erasing = false;
});

// Change brush size
size.addEventListener("input", function() {
    ctx.lineWidth = size.value;
    sizeValue.textContent = size.value;
});

// Eraser button
document.getElementById("eraser").addEventListener("click", function() {
    erasing = true;
    ctx.strokeStyle = "white";
    shape.value = "freehand";
});

// Undo button
document.getElementById("undo").addEventListener("click", function() {

    if (history.length > 0) {

        const previous = history.pop();

        ctx.putImageData(previous, 0, 0);
    }
});

// Clear canvas button
document.getElementById("clear").addEventListener("click", function() {

    history.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Save drawing button
document.getElementById("save").addEventListener("click", function() {

    const link = document.createElement("a");

    link.download = "MyDrawing.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});

// Select a new shape
shape.addEventListener("change", function() {
    erasing = false;
    ctx.strokeStyle = color.value;
});
