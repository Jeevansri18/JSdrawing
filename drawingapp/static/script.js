
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const tool = document.getElementById("tool");
const color = document.getElementById("color");
const size = document.getElementById("size");
const sizeValue = document.getElementById("sizeValue");
const fill = document.getElementById("fill");

let drawing = false;
let startX = 0;
let startY = 0;

let history = [];
let redoHistory = [];

let snapshot = null;

ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.fillStyle = "white";
ctx.fillRect(0, 0, canvas.width, canvas.height);

function saveHistory() {
    history.push(canvas.toDataURL());
    if (history.length > 30) {
        history.shift();
    }
    redoHistory = [];
}

saveHistory();

function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (e.clientX - rect.left) * canvas.width / rect.width,
        y: (e.clientY - rect.top) * canvas.height / rect.height
    };
}

size.addEventListener("input", function () {
    sizeValue.textContent = size.value;
});

function drawShape(x, y) {
    const width = x - startX;
    const height = y - startY;

    ctx.beginPath();

    switch (tool.value) {

        case "line":
            ctx.moveTo(startX, startY);
            ctx.lineTo(x, y);
            ctx.stroke();
            break;

        case "rectangle":
            if (fill.checked) {
                ctx.fillRect(startX, startY, width, height);
            } else {
                ctx.strokeRect(startX, startY, width, height);
            }
            break;

        case "square":
            let side = Math.min(Math.abs(width), Math.abs(height));
            let sx = startX + (width < 0 ? -side : 0);
            let sy = startY + (height < 0 ? -side : 0);

            if (fill.checked) {
                ctx.fillRect(sx, sy, side, side);
            } else {
                ctx.strokeRect(sx, sy, side, side);
            }
            break;

        case "circle":
            let radius = Math.sqrt(width * width + height * height);
            ctx.arc(startX, startY, radius, 0, Math.PI * 2);

            if (fill.checked) {
                ctx.fill();
            } else {
                ctx.stroke();
            }
            break;

        case "ellipse":
            ctx.ellipse(
                startX + width / 2,
                startY + height / 2,
                Math.abs(width / 2),
                Math.abs(height / 2),
                0, 0, Math.PI * 2
            );

            if (fill.checked) {
                ctx.fill();
            } else {
                ctx.stroke();
            }
            break;

        case "triangle":
            ctx.moveTo(startX + width / 2, startY);
            ctx.lineTo(startX, y);
            ctx.lineTo(x, y);
            ctx.closePath();

            if (fill.checked) ctx.fill();
            else ctx.stroke();
            break;

        case "diamond":
            ctx.moveTo(startX + width / 2, startY);
            ctx.lineTo(x, startY + height / 2);
            ctx.lineTo(startX + width / 2, y);
            ctx.lineTo(startX, startY + height / 2);
            ctx.closePath();

            if (fill.checked) ctx.fill();
            else ctx.stroke();
            break;

        case "star":
            drawPolygon(5, true, x, y);
            break;

        case "pentagon":
            drawPolygon(5, false, x, y);
            break;

        case "hexagon":
            drawPolygon(6, false, x, y);
            break;

        case "arrow":
            ctx.moveTo(startX, startY);
            ctx.lineTo(x, y);
            ctx.stroke();

            let angle = Math.atan2(height, width);
            let head = 15;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(
                x - head * Math.cos(angle - Math.PI / 6),
                y - head * Math.sin(angle - Math.PI / 6)
            );
            ctx.lineTo(
                x - head * Math.cos(angle + Math.PI / 6),
                y - head * Math.sin(angle + Math.PI / 6)
            );
            ctx.closePath();
            ctx.fill();
            break;
    }
}

function drawPolygon(sides, star, x, y) {
    let radius = Math.sqrt(
        Math.pow(x - startX, 2) + Math.pow(y - startY, 2)
    );

    let centerX = startX;
    let centerY = startY;
    let points = star ? sides * 2 : sides;

    ctx.beginPath();

    for (let i = 0; i < points; i++) {
        let r = star && i % 2 === 1 ? radius / 2 : radius;
        let angle = (Math.PI * 2 * i / points) - Math.PI / 2;

        let px = centerX + r * Math.cos(angle);
        let py = centerY + r * Math.sin(angle);

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();

    if (fill.checked) ctx.fill();
    else ctx.stroke();
}

canvas.addEventListener("pointerdown", function (e) {
    drawing = true;

    const pos = getPosition(e);

    startX = pos.x;
    startY = pos.y;

    ctx.strokeStyle = color.value;
    ctx.fillStyle = color.value;
    ctx.lineWidth = Number(size.value);

    snapshot = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    if (tool.value === "pencil" || tool.value === "eraser") {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.strokeStyle = tool.value === "eraser" ? "white" : color.value;
    }

    canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return;

    const pos = getPosition(e);

    if (tool.value === "pencil" || tool.value === "eraser") {
        ctx.lineWidth = tool.value === "eraser"
            ? Number(size.value) * 3
            : Number(size.value);

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    } else {
        ctx.putImageData(snapshot, 0, 0);

        ctx.strokeStyle = color.value;
        ctx.fillStyle = color.value;
        ctx.lineWidth = Number(size.value);

        drawShape(pos.x, pos.y);
    }
});

function stopDrawing() {
    if (!drawing) return;

    drawing = false;
    saveHistory();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

document.getElementById("clear").addEventListener("click", function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    saveHistory();
});

document.getElementById("undo").addEventListener("click", function () {
    if (history.length > 1) {
        redoHistory.push(history.pop());

        let previous = new Image();
        previous.src = history[history.length - 1];

        previous.onload = function () {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(previous, 0, 0);
        };
    }
});

document.getElementById("redo").addEventListener("click", function () {
    if (redoHistory.length > 0) {
        let next = redoHistory.pop();
        history.push(next);

        let img = new Image();
        img.src = next;

        img.onload = function () {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        };
    }
});

document.getElementById("download").addEventListener("click", function () {
    const link = document.createElement("a");

    link.download = "my-drawing.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
