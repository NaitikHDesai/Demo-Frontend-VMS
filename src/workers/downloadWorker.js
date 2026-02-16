// src/workers/downloadWorker.js
onmessage = (e) => {
    const { arrayBuffer, fileName, platform } = e.data;

    if (platform === "capacitor") {
        const u8 = new Uint8Array(arrayBuffer);
        const chunkSize = 0x8000;
        let binary = "";
        for (let i = 0; i < u8.length; i += chunkSize) {
            binary += String.fromCharCode.apply(null, u8.subarray(i, i + chunkSize));
        }
        const base64 = btoa(binary);
        postMessage({ base64, fileName });
    } else {
        postMessage({ arrayBuffer }, [arrayBuffer]);
    }
};
