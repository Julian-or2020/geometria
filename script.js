// Variables del juego
let currentFigure = null;
let score = 0;
let level = 1;
let streak = 0;
let attempts = 0;
let correctAnswers = 0;
let currentDimensions = {};

// Tipos de figuras y sus propiedades
const figureTypes = {
    rectangle: {
        name: 'Rectángulo',
        formula: 'Área = base × altura',
        dimensions: ['base', 'altura'],
        calculate: (dims) => dims.base * dims.altura,
        color: '#ff6b6b'
    },
    square: {
        name: 'Cuadrado',
        formula: 'Área = lado²',
        dimensions: ['lado'],
        calculate: (dims) => dims.lado * dims.lado,
        color: '#4ecdc4'
    },
    triangle: {
        name: 'Triángulo',
        formula: 'Área = (base × altura) ÷ 2',
        dimensions: ['base', 'altura'],
        calculate: (dims) => (dims.base * dims.altura) / 2,
        color: '#45b7d1'
    },
    circle: {
        name: 'Círculo',
        formula: 'Área = π × radio²',
        dimensions: ['radio'],
        calculate: (dims) => Math.PI * dims.radio * dims.radio,
        color: '#667eea'
    }
};

// Niveles de dificultad
const levels = {
    1: { name: 'Principiante', maxValue: 10, figures: ['rectangle', 'square'] },
    2: { name: 'Intermedio', maxValue: 15, figures: ['rectangle', 'square', 'triangle'] },
    3: { name: 'Avanzado', maxValue: 20, figures: ['rectangle', 'square', 'triangle', 'circle'] },
    4: { name: 'Experto', maxValue: 25, figures: ['rectangle', 'square', 'triangle', 'circle'] },
    5: { name: 'Maestro', maxValue: 30, figures: ['rectangle', 'square', 'triangle', 'circle'] }
};

// Función para formatear números sin decimales innecesarios
function formatNumber(number) {
    if (Number.isInteger(number)) {
        return number.toString();
    }
    return parseFloat(number.toFixed(2)).toString();
}

function generateNewFigure() {
    const currentLevel = levels[level];
    const availableFigures = currentLevel.figures;
    const figureType = availableFigures[Math.floor(Math.random() * availableFigures.length)];
    
    currentFigure = figureTypes[figureType];
    currentDimensions = {};

    // Generar dimensiones aleatorias según el nivel
    currentFigure.dimensions.forEach(dim => {
        if (dim === 'radio') {
            currentDimensions[dim] = Math.floor(Math.random() * currentLevel.maxValue / 2) + 2;
        } else {
            currentDimensions[dim] = Math.floor(Math.random() * currentLevel.maxValue) + 3;
        }
    });

    updateFigureDisplay();
    createInputs();
    document.getElementById('inputSection').style.display = 'block';
    document.getElementById('areaInput').value = '';
    hideFeedback();
}

function updateFigureDisplay() {
    const canvas = document.getElementById('figureCanvas');
    const info = document.getElementById('figureInfo');
    const name = document.getElementById('figureName');
    const formula = document.getElementById('figureFormula');

    // Limpiar canvas
    canvas.innerHTML = '';

    // Actualizar información
    name.textContent = currentFigure.name;
    formula.textContent = currentFigure.formula;

    // Dibujar figura
    drawFigure(canvas);
}

function drawFigure(canvas) {
    const shape = document.createElement('div');
    shape.className = 'shape';

    switch (currentFigure.name.toLowerCase()) {
        case 'rectángulo':
            const rectWidth = Math.min(200, currentDimensions.base * 15);
            const rectHeight = Math.min(150, currentDimensions.altura * 12);
            shape.className += ' rectangle';
            shape.style.width = rectWidth + 'px';
            shape.style.height = rectHeight + 'px';
            shape.style.left = '50%';
            shape.style.top = '50%';
            shape.style.transform = 'translate(-50%, -50%)';
            break;

        case 'cuadrado':
            const sideSize = Math.min(180, currentDimensions.lado * 15);
            shape.className += ' square';
            shape.style.width = sideSize + 'px';
            shape.style.height = sideSize + 'px';
            shape.style.left = '50%';
            shape.style.top = '50%';
            shape.style.transform = 'translate(-50%, -50%)';
            break;

        case 'triángulo':
            const triBase = Math.min(200, currentDimensions.base * 12);
            const triHeight = Math.min(150, currentDimensions.altura * 10);
            shape.className += ' triangle';
            shape.style.borderLeft = (triBase / 2) + 'px solid transparent';
            shape.style.borderRight = (triBase / 2) + 'px solid transparent';
            shape.style.borderBottom = triHeight + 'px solid #45b7d1';
            shape.style.left = '50%';
            shape.style.top = '50%';
            shape.style.transform = 'translate(-50%, -50%)';
            break;

        case 'círculo':
            const circleSize = Math.min(180, currentDimensions.radio * 20);
            shape.className += ' circle';
            shape.style.width = circleSize + 'px';
            shape.style.height = circleSize + 'px';
            shape.style.left = '50%';
            shape.style.top = '50%';
            shape.style.transform = 'translate(-50%, -50%)';
            break;
    }

    canvas.appendChild(shape);

    // Agregar etiquetas con dimensiones
    addDimensionLabels(canvas, shape);
}

function addDimensionLabels(canvas, shape) {
    Object.entries(currentDimensions).forEach(([dim, value], index) => {
        const label = document.createElement('div');
        label.textContent = `${dim}: ${value}`;
        label.style.position = 'absolute';
        label.style.background = 'rgba(255, 255, 255, 0.9)';
        label.style.padding = '5px 10px';
        label.style.borderRadius = '5px';
        label.style.fontSize = '14px';
        label.style.fontWeight = 'bold';
        label.style.color = '#333';
        label.style.border = '2px solid #ddd';
        
        // Posicionar etiquetas
        switch (index) {
            case 0:
                label.style.bottom = '20px';
                label.style.right = '20px';
                break;
            case 1:
                label.style.top = '20px';
                label.style.left = '20px';
                break;
        }
        
        canvas.appendChild(label);
    });
}

function createInputs() {
    const inputContainer = document.getElementById('dimensionInputs');
    inputContainer.innerHTML = '';

    Object.entries(currentDimensions).forEach(([dim, value]) => {
        const inputGroup = document.createElement('div');
        inputGroup.className = 'input-group';
        
        inputGroup.innerHTML = `
            <label>${dim.charAt(0).toUpperCase() + dim.slice(1)}: ${value}</label>
            <p style="font-size: 0.9em; color: #666; margin: 5px 0;">
                ${dim === 'radio' ? '(π ≈ 3.14159)' : ''}
            </p>
        `;
        
        inputContainer.appendChild(inputGroup);
    });
}

function checkAnswer() {
    attempts++;
    const userAnswer = parseFloat(document.getElementById('areaInput').value);
    const correctAnswer = currentFigure.calculate(currentDimensions);
    
    // Tolerancia para respuestas aproximadas
    const tolerance = Math.max(0.1, correctAnswer * 0.02);
    const isCorrect = Math.abs(userAnswer - correctAnswer) <= tolerance;

    if (isCorrect) {
        handleCorrectAnswer(correctAnswer);
    } else {
        handleIncorrectAnswer(correctAnswer);
    }

    updateStats();
    updateProgress();
}

function handleCorrectAnswer(correctAnswer) {
    streak++;
    correctAnswers++;
    const points = calculatePoints();
    score += points;
    
    showFeedback(`¡Excelente! 🎉 La respuesta correcta es ${formatNumber(correctAnswer)}. Has ganado ${points} puntos.`, 'success');
    
    // Verificar si debe subir de nivel
    if (correctAnswers % 5 === 0 && level < 5) {
        levelUp();
    }
}

function handleIncorrectAnswer(correctAnswer) {
    streak = 0;
    showFeedback(`❌ Incorrecto. La respuesta correcta es ${formatNumber(correctAnswer)}. ¡Sigue intentando!`, 'error');
}

function calculatePoints() {
    let basePoints = 10;
    const streakBonus = Math.min(streak * 2, 20);
    const levelBonus = (level - 1) * 5;
    return basePoints + streakBonus + levelBonus;
}

function levelUp() {
    level++;
    showFeedback(`🏆 ¡Felicitaciones! Has subido al nivel ${level}: ${levels[level].name}`, 'success');
    updateLevelBadge();
}

function updateStats() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('streak').textContent = streak;
    document.getElementById('attempts').textContent = attempts;
}

function updateProgress() {
    const progressInLevel = (correctAnswers % 5) * 20;
    document.getElementById('progressBar').style.width = progressInLevel + '%';
}

function updateLevelBadge() {
    const badge = document.getElementById('levelBadge');
    badge.textContent = `Nivel ${level} - ${levels[level].name}`;
    
    // Animación de celebración
    badge.style.animation = 'none';
    setTimeout(() => {
        badge.style.animation = 'slideIn 0.8s ease-out';
    }, 10);
}

function showFeedback(message, type) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.className = `feedback ${type} show`;
    
    setTimeout(() => {
        hideFeedback();
    }, 4000);
}

function hideFeedback() {
    const feedback = document.getElementById('feedback');
    feedback.classList.remove('show');
}

function showHint() {
    if (!currentFigure) {
        showFeedback('Primero genera una nueva figura para obtener una pista.', 'error');
        return;
    }

    let hint = `💡 Pista: Para calcular el área de un ${currentFigure.name.toLowerCase()}, usa la fórmula: ${currentFigure.formula}`;
    
    if (currentFigure.name === 'Círculo') {
        hint += ' Recuerda que π ≈ 3.14159';
    }
    
    showFeedback(hint, 'success');
}

// Evento para presionar Enter en el input
document.addEventListener('DOMContentLoaded', function() {
    const areaInput = document.getElementById('areaInput');
    if (areaInput) {
        areaInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkAnswer();
            }
        });
    }
    
    // Inicializar el juego
    updateStats();
    updateLevelBadge();
});