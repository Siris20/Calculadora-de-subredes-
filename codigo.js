function calcularSubredes() {
    const networkInput = document.getElementById('network').value;
    const numSubredes = parseInt(document.getElementById('num_subredes').value);
    const tablaBody = document.getElementById('tablaBody');
    tablaBody.innerHTML = ''; // Limpiar tabla

    // Validar entrada
    if (!networkInput || isNaN(numSubredes) || numSubredes < 1) {
        alert('Por favor, ingrese una red válida y un número de subredes.');
        return;
    }

    // Parsear dirección de red
    const ipOctets = networkInput.split('.').map(Number);
    if (ipOctets.length !== 4 || ipOctets.some(o => isNaN(o) || o < 0 || o > 255)) {
        alert('Formato de red inválido. Use ej. 192.168.1.0');
        return;
    }

    // Calcular número de bits necesarios para las subredes
    const bitsNecesarios = Math.ceil(Math.log2(numSubredes));
    const nuevaMascara = 24 + bitsNecesarios; // Asumimos /24 como base
    if (nuevaMascara > 30) {
        alert('Demasiadas subredes para una red /24.');
        return;
    }

    // Calcular tamaño de subred
    const hostsPorSubred = Math.pow(2, 32 - nuevaMascara);
    const usableHosts = hostsPorSubred - 2; // Restar red y broadcast

    // Convertir IP a número para cálculos
    let ipNum = (ipOctets[0] << 24) + (ipOctets[1] << 16) + (ipOctets[2] << 8) + ipOctets[3];

    // Generar subredes
    for (let i = 0; i < numSubredes; i++) {
        const red = ipNum + (i * hostsPorSubred);
        const primero = red + 1;
        const ultimo = red + hostsPorSubred - 2;
        const broadcast = red + hostsPorSubred - 1;

        // Convertir direcciones a formato legible
        const redStr = ipToString(red);
        const primeroStr = ipToString(primero);
        const ultimoStr = ipToString(ultimo);
        const broadcastStr = ipToString(broadcast);
        const mascaraStr = cidrToMask(nuevaMascara);

        // Agregar fila a la tabla
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${redStr}/${nuevaMascara}</td>
            <td>${primeroStr} - ${ultimoStr}</td>
            <td>${broadcastStr}</td>
            <td>${mascaraStr}</td>
        `;
        tablaBody.appendChild(row);
    }
}

function ipToString(ip) {
    return `${(ip >> 24) & 255}.${(ip >> 16) & 255}.${(ip >> 8) & 255}.${ip & 255}`;
}

function cidrToMask(cidr) {
    const mask = (0xffffffff << (32 - cidr)) >>> 0;
    return `${(mask >> 24) & 255}.${(mask >> 16) & 255}.${(mask >> 8) & 255}.${mask & 255}`;
}