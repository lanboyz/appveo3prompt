import { GoogleGenAI, Type } from "@google/genai";
import type { PromptData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const promptDataSchema = {
    type: Type.OBJECT,
    properties: {
        subjek: { type: Type.STRING, description: "Subjek utama video." },
        usia: { type: Type.STRING, description: "Perkiraan usia subjek." },
        warnaKulit: { type: Type.STRING, description: "Warna kulit subjek." },
        wajah: { type: Type.STRING, description: "Deskripsi detail wajah subjek." },
        rambut: { type: Type.STRING, description: "Deskripsi gaya dan warna rambut." },
        pakaian: { type: Type.STRING, description: "Deskripsi pakaian yang dikenakan." },
        asal: { type: Type.STRING, description: "Asal negara atau budaya subjek." },
        asesoris: { type: Type.STRING, description: "Asesoris yang dikenakan." },
        aksi: { type: Type.STRING, description: "Aksi atau kegiatan yang dilakukan subjek." },
        ekspresi: { type: Type.STRING, description: "Ekspresi wajah subjek." },
        tempat: { type: Type.STRING, description: "Lokasi atau latar tempat video." },
        waktu: { type: Type.STRING, description: "Waktu (pagi, siang, malam) dalam video." },
        gerakanKamera: { type: Type.STRING, description: "Deskripsi pergerakan kamera." },
        pencahayaan: { type: Type.STRING, description: "Jenis dan gaya pencahayaan." },
        gayaVideo: { type: Type.STRING, description: "Gaya visual video (cth: sinematik, anime)." },
        kualitasVideo: { type: Type.STRING, description: "Kualitas teknis video (cth: 8K, hyperrealistic)." },
        suasanaVideo: { type: Type.STRING, description: "Suasana atau mood video." },
        suaraMusik: { type: Type.STRING, description: "Deskripsi suara atau musik latar." },
        kalimatDiucapkan: { type: Type.STRING, description: "Kalimat yang diucapkan oleh subjek (jika ada)." },
        detailTambahan: { type: Type.STRING, description: "Detail kecil tambahan untuk memperkaya adegan." },
    },
    required: ["subjek", "aksi", "tempat", "gayaVideo", "kualitasVideo"]
};


export const expandPromptIdea = async (idea: string): Promise<Omit<PromptData, 'idePrompt' | 'negativePrompt'>> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Anda adalah seorang penulis skenario dan sutradara virtual yang sangat imajinatif, bertugas membuat prompt untuk model video Veo 3. Ambil ide dasar ini: "${idea}", dan kembangkan menjadi deskripsi yang SANGAT LENGKAP, SANGAT DETAIL, dan KAYA SECARA VISUAL. Isi SETIAP kolom dalam skema JSON yang diberikan dengan informasi yang spesifik, hidup, dan koheren. Jangan biarkan ada kolom yang kosong kecuali 'kalimatDiucapkan' jika tidak relevan. Jawaban harus dalam Bahasa Indonesia.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: promptDataSchema,
            },
        });

        const text = response.text.trim();
        const expandedData = JSON.parse(text);
        
        return expandedData;

    } catch (error) {
        console.error("Gemini API call failed (expandPromptIdea):", error);
        throw new Error("Gagal berkomunikasi dengan Gemini API untuk mengembangkan ide.");
    }
};


export const generateFinalPrompts = async (data: PromptData): Promise<{ indonesia: string; inggris: string; json: string; }> => {
    try {
        const promptDetails = { ...data };
        delete (promptDetails as any).idePrompt; // Hapus field yang tidak relevan

        // Hasilkan prompt Bahasa Indonesia
        const indonesianPromptResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Anda adalah seorang novelis visual dan ahli prompt engineering untuk Veo 3. Tugas Anda adalah mengubah data terstruktur berikut menjadi sebuah paragraf tunggal yang SANGAT DETAIL, imersif, dan sinematik dalam Bahasa Indonesia. Gunakan bahasa yang kaya, puitis, dan membangkitkan indra untuk mendeskripsikan setiap elemen. Pastikan semua detail dari data terstruktur terjalin secara mulus menjadi narasi visual yang hidup dan mengalir, seolah-olah Anda sedang melukis adegan dengan kata-kata. Jangan hanya mendaftar detailnya, tetapi hidupkanlah. Detail: ${JSON.stringify(promptDetails, null, 2)}`,
        });

        const indonesia = indonesianPromptResponse.text.trim();

        // Hasilkan prompt Bahasa Inggris langsung dari data terstruktur
        const englishGenerationPrompt = `You are a visual novelist and an expert prompt engineer for the Veo 3 model. Your task is to transform the following structured data into a single, EXTREMELY DETAILED, immersive, and cinematic paragraph in high-quality, evocative English. Use rich, poetic, and sensory language to describe every element. Ensure all details from the structured data are seamlessly woven into a vivid, flowing visual narrative, as if painting a scene with words. Do not just list the details; bring them to life.
        
        Details: ${JSON.stringify(promptDetails, null, 2)}
        
        IMPORTANT: The value in the 'kalimatDiucapkan' field is a direct quote. If it contains text, you MUST include it in the final prompt exactly as it is, without translation.`;

        const englishPromptResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: englishGenerationPrompt,
        });
        
        const inggris = englishPromptResponse.text.trim();

        // Hasilkan prompt JSON Bahasa Inggris
        const jsonGenerationPrompt = `You are a data translation service. Your task is to take the following JSON object, which contains descriptions in Indonesian, and convert it into a new JSON object. The new object must have the identical keys, but all string values must be translated into highly descriptive, evocative, and detailed English. 
        
        IMPORTANT: The value for the key 'kalimatDiucapkan' must NOT be translated. It must be copied exactly as it is. All other values must be translated to English.

        The final output must ONLY be the raw JSON object itself, without any surrounding text or markdown.

        Input JSON: ${JSON.stringify(promptDetails, null, 2)}`;
        
        const jsonPromptResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: jsonGenerationPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: promptDataSchema
            }
        });

        const rawJsonText = jsonPromptResponse.text.trim();
        const jsonObject = JSON.parse(rawJsonText);
        const json = JSON.stringify(jsonObject, null, 2);

        return { indonesia, inggris, json };

    } catch (error) {
        console.error("Gemini API call failed (generateFinalPrompts):", error);
        throw new Error("Gagal berkomunikasi dengan Gemini API untuk menghasilkan prompt akhir.");
    }
};