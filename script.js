// ===============================
// 🎯 AVENTURA GEOMÉTRICA - RED
// ===============================
// Versión mejorada: Control de intentos, feedback visual,
// botón “Siguiente Figura”, accesibilidad y motivación.

let currentFigure = null, score = 0, level = 1, streak = 0, attempts = 0, correctAnswers = 0, currentDimensions = {};
let figureAttempts = 0;
const maxAttemptsPerFigure = 3;

// Tipos de figuras geométricas
const figureTypes = {
    cuadrado: {
        name: "Cuadrado",
        dimensions: ["lado"],
        calculate: ({ lado }) => lado * lado,
        formula: "Área = lado × lado"
    },
    rectangulo: {
        name: "Rectángulo",
        dimensions: ["base", "altura"],
        calculate: ({ base, altura }) => base * altura,
        formula: "Área = base × altura"
    },
    triangulo: {
        name: "Triángulo",
        dimensions: ["base", "altura"],
        calculate: ({ base, altura }) => (base * altura) / 2,
        formula: "Área = (base × altura) ÷ 2"
    },
    circulo: {
        name: "Círculo",
        dimensions: ["radio"],
        calculate: ({ radio }) => Math.PI * radio * radio,
        formula: "Área = π × radio²"
    }
};

// Niveles de dificultad
const levels = {
    1: { figures: ["cuadrado", "rectangulo"], maxValue: 10 },
    2: { figures: ["cuadrado", "rectangulo", "triangulo"], maxValue: 15 },
    3: { figures: ["cuadrado", "rectangulo", "triangulo", "circulo"], maxValue: 20 },
    4: { figures: ["rectangulo", "triangulo", "circulo"], maxValue: 30 },
    5: { figures: ["triangulo", "circulo"], maxValue: 40 }
};

// ===============================
// Función principal: Nueva figura
// ===============================
function generateNewFigure() {
    figureAttempts = 0; // Reinicia los intentos
    const currentLevel = levels[level];
    const availableFigures = currentLevel.figures;
    const figureType = availableFigures[Math.floor(Math.random() * availableFigures.length)];

    currentFigure = figureTypes[figureType];
    currentDimensions = {};

    currentFigure.dimensions.forEach(dim => {
        currentDimensions[dim] = Math.floor(Math.random() * currentLevel.maxValue) + 3;
    });

    updateFigureDisplay();
    createInputs();
    document.getElementById('inputSection').style.display = 'block';
    document.getElementById('areaInput').value = '';
    hideFeedback();

    // Eliminar botón "Siguiente Figura" si existía
    document.getElementById('nextButton')?.remove();
}

// ===============================
// Mostrar figura y datos
// ===============================
function updateFigureDisplay() {
    const name = currentFigure.name;
    document.getElementById("figureName").textContent = name;
    document.getElementById("figureFormula").textContent = currentFigure.formula;

    const canvas = document.getElementById("figureCanvas");
    canvas.innerHTML = '';

    // Representación visual simple
    const shape = document.createElement('div');
    shape.className = "shape";
    shape.style.background = "#7b68ee";
    shape.style.margin = "auto";

    if (name === "Cuadrado") {
        shape.style.width = "150px";
        shape.style.height = "150px";
    } else if (name === "Rectángulo") {
        shape.style.width = "200px";
        shape.style.height = "120px";
    } else if (name === "Triángulo") {
        shape.style.width = "0";
        shape.style.height = "0";
        shape.style.borderLeft = "80px solid transparent";
        shape.style.borderRight = "80px solid transparent";
        shape.style.borderBottom = "140px solid #7b68ee";
    } else if (name === "Círculo") {
        shape.style.width = "160px";
        shape.style.height = "160px";
        shape.style.borderRadius = "50%";
    }

    canvas.appendChild(shape);
}

// ===============================
// Crear inputs dinámicos
// ===============================
function createInputs() {
    const container = document.getElementById('dimensionInputs');
    container.innerHTML = '';
    for (const dim of currentFigure.dimensions) {
        const label = document.createElement('label');
        label.textContent = `${dim.charAt(0).toUpperCase() + dim.slice(1)} (u):`;
        const input = document.createElement('input');
        input.type = 'number';
        input.id = dim;
        input.value = currentDimensions[dim];
        input.disabled = true;
        container.appendChild(label);
        container.appendChild(input);
    }
}

// ===============================
// Verificar respuesta
// ===============================
function checkAnswer() {
    if (!currentFigure) return;

    figureAttempts++;
    attempts++;

    const userAnswer = parseFloat(document.getElementById('areaInput').value);
    const correctAnswer = currentFigure.calculate(currentDimensions);

    const tolerance = Math.max(0.1, correctAnswer * 0.02);
    const isCorrect = Math.abs(userAnswer - correctAnswer) <= tolerance;

    if (isCorrect) {
        handleCorrectAnswer(correctAnswer);
    } else {
        handleIncorrectAnswer(correctAnswer);
    }

    updateStats();
}

// ===============================
// Manejo de respuestas correctas
// ===============================
function handleCorrectAnswer(correctAnswer) {
    streak++;
    correctAnswers++;
    const points = calculatePoints();
    score += points;
    playSound('success');

    showFeedback(`✅ ¡Excelente! La respuesta correcta es ${formatNumber(correctAnswer)}. Has ganado ${points} puntos.`, 'success');
    highlightBackground("#d4edda");

    createNextButton();

    if (correctAnswers % 5 === 0 && level < 5) {
        levelUp();
    }
}

// ===============================
// Manejo de respuestas incorrectas
// ===============================
function handleIncorrectAnswer(correctAnswer) {
    streak = 0;
    playSound('error');

    const remaining = maxAttemptsPerFigure - figureAttempts;
    if (remaining > 0) {
        showFeedback(`⚠️ Incorrecto. Te quedan ${remaining} intento(s) para esta figura.`, 'error');
        highlightBackground("#f8d7da");
    } else {
        showFeedback(`❌ Has agotado tus intentos. La respuesta correcta era ${formatNumber(correctAnswer)}.`, 'error');
        highlightBackground("#ffeeba");
        createNextButton();
    }
}

// ===============================
// Actualización de estadísticas
// ===============================
function updateStats() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('streak').textContent = streak;
    document.getElementById('attempts').textContent = attempts;

    const progress = Math.min((correctAnswers % 5) * 20, 100);
    document.getElementById('progressBar').style.width = `${progress}%`;
}

// ===============================
// Subir de nivel
// ===============================
function levelUp() {
    level++;
    const badge = document.getElementById('levelBadge');
    badge.textContent = `Nivel ${level} - ¡Has avanzado!`;
    badge.style.background = "linear-gradient(45deg, #43a047, #8bc34a)";
    setTimeout(() => badge.style.background = "linear-gradient(45deg, #ff6b6b, #ffa726)", 1500);
}

// ===============================
// Funciones auxiliares
// ===============================
function calculatePoints() {
    return 10 + level * 2;
}

function formatNumber(num) {
    return parseFloat(num.toFixed(2));
}

function hideFeedback() {
    const feedback = document.getElementById('feedback');
    feedback.classList.remove('show', 'success', 'error');
}

function showFeedback(message, type) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.className = `feedback show ${type}`;
}

function highlightBackground(color) {
    const original = document.body.style.background;
    document.body.style.transition = "background 0.4s ease";
    document.body.style.background = color;
    setTimeout(() => {
        document.body.style.background = original || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    }, 600);
}

// ===============================
// Botón "Siguiente Figura"
// ===============================
function createNextButton() {
    if (!document.getElementById('nextButton')) {
        const nextBtn = document.createElement('button');
        nextBtn.id = "nextButton";
        nextBtn.className = "btn btn-primary";
        nextBtn.textContent = "➡️ Siguiente Figura";
        nextBtn.onclick = generateNewFigure;
        document.querySelector('.controls-panel').appendChild(nextBtn);
    }
}

// ===============================
// Pista para el estudiante
// ===============================
function showHint() {
    if (!currentFigure) return;
    const hint = `Recuerda la fórmula: ${currentFigure.formula}`;
    showFeedback(`💡 ${hint}`, 'success');
}

// ===============================
// Efectos de sonido
// ===============================
function playSound(type) {
    const audio = new Audio();
    audio.src = type === 'success'
        ? 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_3c7a7bfa43.mp3?filename=success-1-6297.mp3'
        : 'https://cdn.pixabay.com/download/audio/2021/09/20/audio_3b6dbb8a38.mp3?filename=error-126627.mp3';
    audio.volume = 0.3;
    audio.play();
}
