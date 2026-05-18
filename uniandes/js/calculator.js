document.addEventListener('DOMContentLoaded', () => {
    const pantallaHistorial = document.getElementById('pantalla-historial');
    const pantallaResultado = document.getElementById('pantalla-resultado');
    const botones = document.querySelectorAll('.btn-calc');

    let expresionActual = '';
    let reiniciarPantalla = false;

    // 1. Control de Entrada: Añade números, operadores o funciones a la expresión
    function manejarEntrada(valor) {
        if (reiniciarPantalla) {
            // Si hay un resultado previo en pantalla y el usuario escribe un número, limpia e inicia nuevo cálculo
            if (!isNaN(valor) || valor === '.' || valor === 'π' || valor === 'e') {
                expresionActual = '';
            }
            reiniciarPantalla = false;
        }
        expresionActual += valor;
        pantallaResultado.value = expresionActual;
    }

    // 2. Control de Acciones: Borrar todo, retroceso o evaluar expresión
    function manejarAccion(accion) {
        if (accion === 'clear') {
            expresionActual = '';
            pantallaHistorial.value = '';
            pantallaResultado.value = '0';
        } else if (accion === 'delete') {
            expresionActual = expresionActual.slice(0, -1);
            pantallaResultado.value = expresionActual || '0';
        } else if (accion === 'equal') {
            evaluarExpresion();
        }
    }

    // 3. Escuchar Eventos de Clic (Teclado Visual / Pantalla Táctil)
    botones.forEach(boton => {
        boton.addEventListener('click', () => {
            const valor = boton.dataset.value;
            const accion = boton.dataset.action;

            if (accion) {
                manejarAccion(accion);
            } else if (valor) {
                manejarEntrada(valor);
            }
        });
    });

    // 4. Escuchar Eventos de Teclado Físico
    document.addEventListener('keydown', (e) => {
        const key = e.key;

        // Evitar conflictos con atajos nativos del sistema (ej: Ctrl+R, Ctrl+Shift+I, etc.)
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        // Mapeo de números del 0 al 9 y punto decimal
        if (!isNaN(key) && key!== ' ') {
            manejarEntrada(key);
        } else if (key === '.') {
            manejarEntrada('.');
        } 
        // Mapeo de operadores aritméticos (mapeados a los caracteres visuales de la interfaz)
        else if (key === '+') {
            manejarEntrada('+');
        } else if (key === '-') {
            manejarEntrada('-');
        } else if (key === '*') {
            e.preventDefault(); // Evita scroll o acciones secundarias
            manejarEntrada('×');
        } else if (key === '/') {
            e.preventDefault(); // Evita abrir la búsqueda rápida en navegadores como Firefox o Chrome
            manejarEntrada('÷');
        } else if (key === '^') {
            manejarEntrada('^');
        } else if (key === '(') {
            manejarEntrada('(');
        } else if (key === ')') {
            manejarEntrada(')');
        } 
        // Mapeo de teclas de acción y control
        else if (key === 'Enter' || key === '=') {
            e.preventDefault(); // Evita que se dispare el evento 'click' en el último botón enfocado
            manejarAccion('equal');
        } else if (key === 'Backspace') {
            e.preventDefault(); // Evita retroceder de página en algunos entornos
            manejarAccion('delete');
        } else if (key === 'Escape') {
            e.preventDefault();
            manejarAccion('clear');
        } 
        // Mapeo de constantes mediante letras rápidas
        else if (key.toLowerCase() === 'p') {
            manejarEntrada('π'); // "P" escribe el valor de PI
        } else if (key.toLowerCase() === 'e') {
            manejarEntrada('e'); // "E" escribe la constante de Euler
        }
    });

    // 5. Motor de Evaluación Segura
    function evaluarExpresion() {
        if (!expresionActual) return;

        try {
            pantallaHistorial.value = expresionActual + ' =';

            // Traducir símbolos lógicos del display a la sintaxis interna de JavaScript
            let formulaJS = expresionActual;
            formulaJS = formulaJS.replace(/×/g, '*');
            formulaJS = formulaJS.replace(/÷/g, '/');
            formulaJS = formulaJS.replace(/π/g, 'Math.PI');
            formulaJS = formulaJS.replace(/e/g, 'Math.E');
            formulaJS = formulaJS.replace(/\^/g, '**');

            // Traducir funciones científicas
            formulaJS = formulaJS.replace(/sin\(/g, 'Math.sin(');
            formulaJS = formulaJS.replace(/cos\(/g, 'Math.cos(');
            formulaJS = formulaJS.replace(/tan\(/g, 'Math.tan(');
            formulaJS = formulaJS.replace(/log\(/g, 'Math.log10(');
            formulaJS = formulaJS.replace(/ln\(/g, 'Math.log(');
            formulaJS = formulaJS.replace(/√\(/g, 'Math.sqrt(');

            // Evaluar de manera segura encapsulando el contexto
            const resultado = new Function(`return ${formulaJS}`)();

            if (resultado === undefined || isNaN(resultado) ||!isFinite(resultado)) {
                throw new Error('Error Matemático');
            }

            // Resolver problemas de precisión con coma flotante y guardar estado
            pantallaResultado.value = Number(resultado.toFixed(8)).toString();
            expresionActual = pantallaResultado.value;
            reiniciarPantalla = true;
        } catch (error) {
            pantallaResultado.value = 'Error';
            expresionActual = '';
            reiniciarPantalla = true;
        }
    }
});