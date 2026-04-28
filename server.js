const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { exec } = require('child_process');
const os = require('os');
const net = require('net');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let blockedTotal = 147;
let adaptCycles = 1284;

/* ===============================
   TRAFFIC REAL + SIMULATION MODE
================================= */
setInterval(() => {
    const trafficCount = Math.floor(Math.random() * 100);

    if (trafficCount > 85) blockedTotal++;

    io.emit('updateTraffic', {
        count: trafficCount,
        blockedTotal
    });

    if (trafficCount > 70) {
        io.emit('newLog', {
            time: new Date().toLocaleTimeString(),
            ip: `45.${rand()}.${rand()}.${rand()}`,
            msg: randomLog(),
            type: randomType()
        });
    }

}, 2000);

/* ===============================
   CONNECTION
================================= */
io.on('connection', (socket) => {
    console.log('🔗 User connected');

    socket.on('requestDivineScan', async () => {
        console.log('⚔️ MAHORAGA REAL SCAN START');

        adaptCycles++;

        const results = [];

        /* 1. Check local ports */
        const openPorts = await scanPorts([21,22,23,80,135,139,443,445,3389]);

        if(openPorts.length > 0){
            results.push({
                type:'warn',
                msg:`OPEN PORTS: ${openPorts.join(', ')}`
            });
        } else {
            results.push({
                type:'safe',
                msg:'No dangerous common ports open'
            });
        }

        /* 2. Check OS */
        results.push({
            type:'safe',
            msg:`SYSTEM: ${os.type()} ${os.release()}`
        });

        /* 3. Check Memory */
        const freeMem = Math.round(os.freemem()/1024/1024);
        results.push({
            type:'safe',
            msg:`FREE MEMORY: ${freeMem} MB`
        });

        /* 4. Windows RDP check */
        if(openPorts.includes(3389)){
            results.push({
                type:'vuln',
                msg:'RDP PORT 3389 OPEN - brute force risk'
            });
        }

        /* 5. Node version */
        results.push({
            type:'safe',
            msg:`NODE ENGINE: ${process.version}`
        });

        setTimeout(()=>{
            socket.emit('scanResult',{
                scanResults: results,
                adaptCycles
            });
        },2500);

    });

});

/* ===============================
   HELPERS
================================= */

function rand(){
    return Math.floor(Math.random()*255);
}

function randomType(){
    const arr=['blocked','detected','critical'];
    return arr[Math.floor(Math.random()*arr.length)];
}

function randomLog(){
    const arr=[
        'Brute force RDP attempt',
        'SSH password spray',
        'SQL Injection blocked',
        'Suspicious PowerShell activity',
        'Port scan detected'
    ];
    return arr[Math.floor(Math.random()*arr.length)];
}

/* Real port scanner localhost */
function checkPort(port){
    return new Promise(resolve=>{
        const socket = new net.Socket();

        socket.setTimeout(400);

        socket.on('connect', ()=>{
            socket.destroy();
            resolve(true);
        });

        socket.on('timeout', ()=>{
            socket.destroy();
            resolve(false);
        });

        socket.on('error', ()=>{
            resolve(false);
        });

        socket.connect(port,'127.0.0.1');
    });
}

async function scanPorts(portList){
    const open = [];

    for(const port of portList){
        const ok = await checkPort(port);
        if(ok) open.push(port);
    }

    return open;
}

/* ===============================
   START
================================= */

server.listen(3000, () => {
    console.log('===================================');
    console.log(' MAHORAGA REAL MODE ACTIVE ');
    console.log(' http://localhost:3000 ');
    console.log('===================================');
});