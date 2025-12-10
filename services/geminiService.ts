import { GoogleGenAI } from "@google/genai";
import { DataPoint } from '../types';

const getClient = () => {
    // NOTE: In a real production app, this should be a backend proxy.
    // However, per instructions, we access process.env.API_KEY directly here.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key is missing");
    }
    return new GoogleGenAI({ apiKey });
};

export const getSummary = async (data: DataPoint[]) => {
    try {
        const ai = getClient();
        const dataStr = data.map(d => `${d.year}년: 체류자 ${d.residents}명, 범죄 ${d.crimes}건`).join('\n');
        
        const prompt = `
        다음은 한국의 2020년~2024년 외국인 체류자 수와 외국인 범죄 건수 데이터입니다.
        
        ${dataStr}

        이 데이터를 바탕으로 최근 5년의 핵심 트렌드를 5줄 이내로 간결하게 요약해주세요.
        반드시 한국어로 작성하고, 불렛 포인트(•)를 사용하세요.
        체류자 수와 범죄 건수의 증감 추세를 명확히 언급하세요.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "요약 정보를 가져오는 중 오류가 발생했습니다. (API Key 확인 필요)";
    }
};

export const getInsights = async (data: DataPoint[], correlation: number) => {
    try {
        const ai = getClient();
        const dataStr = data.map(d => `${d.year}년: 체류자 ${d.residents}명, 범죄 ${d.crimes}건`).join('\n');
        
        const prompt = `
        당신은 사회 데이터 분석 전문가입니다.
        다음은 한국의 2020년~2024년 외국인 체류자 수와 외국인 범죄 건수 데이터입니다.
        상관계수는 약 ${correlation.toFixed(2)} 입니다.

        ${dataStr}

        이 데이터를 심층 분석하여 다음 항목을 포함한 시사점 보고서를 작성해주세요:
        1. 최근 5년의 패턴 해석 (코로나19 영향 등 고려 가능 시 언급)
        2. 체류자 수와 범죄율의 상관관계가 가지는 사회적 의미
        3. 사법 및 행정적 차원의 정책적 시사점
        4. 다문화 사회로의 진입에 따른 갈등 관리 및 오해 불식 방안

        반드시 한국어로 작성하고, 전문적이고 정중한 어조(대학 발표 자료 수준)를 사용하세요.
        마크다운 형식을 사용하여 가독성을 높이세요.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
             config: {
                thinkingConfig: { thinkingBudget: 1024 } 
            }
        });

        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "시사점 분석을 생성하는 중 오류가 발생했습니다. (API Key 확인 필요)";
    }
};
