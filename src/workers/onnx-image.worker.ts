// @ts-expect-error - onnxruntime-web types do not respect package.json exports correctly in strict TS
import * as ort from 'onnxruntime-web';

// Set up ONNX runtime flags for WebGPU
ort.env.wasm.numThreads = 1;

let session: ort.InferenceSession | null = null;
const MODEL_DIM = 512; 

async function initModel(modelUrl: string) {
    if (session) return;

    try {
        // Attempt to load with WebGPU first, fallback to WebGL, then CPU
        const executionProviders = ['webgpu', 'webgl', 'wasm'];
        
        session = await ort.InferenceSession.create(modelUrl, {
            executionProviders,
            graphOptimizationLevel: 'all'
        });
        
        console.log(`Model initialized`);
    } catch (error) {
        console.error("Failed to initialize ONNX model:", error);
        throw error;
    }
}

// Preprocess: Convert ImageData to a Float32Array RGB tensor (1, 3, H, W) normalized to [-1, 1]
function preprocess(imageData: ImageData): ort.Tensor {
    const { data, width, height } = imageData;
    const numPixels = width * height;
    const floatData = new Float32Array(numPixels * 3);

    for (let i = 0; i < numPixels; i++) {
        // Normalize 0-255 to -1.0 to 1.0
        floatData[i] = (data[i * 4] / 127.5) - 1.0;           // R
        floatData[i + numPixels] = (data[i * 4 + 1] / 127.5) - 1.0; // G
        floatData[i + 2 * numPixels] = (data[i * 4 + 2] / 127.5) - 1.0; // B
    }

    return new ort.Tensor('float32', floatData, [1, 3, height, width]);
}

// Postprocess: Convert output tensor [-1, 1] back to ImageData
function postprocess(tensor: ort.Tensor, width: number, height: number): ImageData {
    const data = tensor.data as Float32Array;
    const numPixels = width * height;
    const imageData = new Uint8ClampedArray(numPixels * 4);

    for (let i = 0; i < numPixels; i++) {
        const r = (data[i] + 1.0) * 127.5;
        const g = (data[i + numPixels] + 1.0) * 127.5;
        const b = (data[i + 2 * numPixels] + 1.0) * 127.5;

        imageData[i * 4] = Math.max(0, Math.min(255, r));
        imageData[i * 4 + 1] = Math.max(0, Math.min(255, g));
        imageData[i * 4 + 2] = Math.max(0, Math.min(255, b));
        imageData[i * 4 + 3] = 255; // Alpha
    }

    return new ImageData(imageData, width, height);
}

self.onmessage = async (e: MessageEvent) => {
    const { type, payload } = e.data;

    try {
        if (type === 'INIT') {
            await initModel(payload.modelUrl);
            self.postMessage({ type: 'INIT_SUCCESS' });
        } 
        else if (type === 'GENERATE') {
            if (!session) throw new Error("Model not initialized");

            const { imageData } = payload;
            
            // 1. Preprocess
            self.postMessage({ type: 'STATUS', message: 'Preprocessing image...' });
            const inputTensor = preprocess(imageData);

            // 2. Inference
            self.postMessage({ type: 'STATUS', message: 'Running WebGPU Inference...' });
            const feeds: Record<string, ort.Tensor> = {};
            feeds[session.inputNames[0]] = inputTensor;
            
            const results = await session.run(feeds);
            const outputTensor = results[session.outputNames[0]];

            // 3. Postprocess
            self.postMessage({ type: 'STATUS', message: 'Finalizing...' });
            const resultImageData = postprocess(outputTensor, imageData.width, imageData.height);

            self.postMessage({ type: 'GENERATE_SUCCESS', payload: { imageData: resultImageData } });
        }
    } catch (error: any) {
        self.postMessage({ type: 'ERROR', payload: error.message });
    }
};
