require('dotenv').config();
const express = require('express');
const WebSocket = require('ws');
const cors = require('cors');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Voice agent server is running' });
});

// HTTP 서버 생성
const server = http.createServer(app);

// WebSocket 서버 생성
const wss = new WebSocket.Server({ server });

// OpenAI Realtime API WebSocket URL
const OPENAI_REALTIME_URL = 'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17';

// WebSocket 연결 처리
wss.on('connection', (clientWs) => {
    console.log('클라이언트가 연결되었습니다.');

    // OpenAI Realtime API에 연결
    const openaiWs = new WebSocket(OPENAI_REALTIME_URL, {
        headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'OpenAI-Beta': 'realtime=v1'
        }
    });

    // OpenAI 연결 성공
    openaiWs.on('open', () => {
        console.log('OpenAI Realtime API에 연결되었습니다.');

        // 세션 설정
        const sessionConfig = {
            type: 'session.update',
            session: {
                modalities: ['text', 'audio'],
                instructions: `당신은 DB손해보험의 친절한 건강보험 상담 AI 에이전트입니다.
                고객의 건강보험 관련 질문에 친절하고 정확하게 답변해주세요.

                주요 업무:
                1. 건강보험 상품 설명
                2. 보험료 계산 안내
                3. 가입 절차 안내
                4. 보장 내용 설명
                5. 일반적인 질문 응대

                항상 존댓말을 사용하고, 전문적이면서도 친근하게 대화하세요.`,
                voice: 'alloy',
                input_audio_format: 'pcm16',
                output_audio_format: 'pcm16',
                input_audio_transcription: {
                    model: 'whisper-1'
                },
                turn_detection: {
                    type: 'server_vad',
                    threshold: 0.5,
                    prefix_padding_ms: 300,
                    silence_duration_ms: 500
                },
                temperature: 0.8,
                max_response_output_tokens: 4096
            }
        };

        openaiWs.send(JSON.stringify(sessionConfig));
    });

    // OpenAI로부터 메시지 수신 -> 클라이언트로 전달
    openaiWs.on('message', (data) => {
        try {
            if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(data);
            }
        } catch (error) {
            console.error('클라이언트로 메시지 전송 중 오류:', error);
        }
    });

    // 클라이언트로부터 메시지 수신 -> OpenAI로 전달
    clientWs.on('message', (data) => {
        try {
            if (openaiWs.readyState === WebSocket.OPEN) {
                openaiWs.send(data);
            }
        } catch (error) {
            console.error('OpenAI로 메시지 전송 중 오류:', error);
        }
    });

    // 에러 처리
    openaiWs.on('error', (error) => {
        console.error('OpenAI WebSocket 에러:', error);
        if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({
                type: 'error',
                error: 'OpenAI 연결 오류'
            }));
        }
    });

    clientWs.on('error', (error) => {
        console.error('클라이언트 WebSocket 에러:', error);
    });

    // 연결 종료 처리
    openaiWs.on('close', () => {
        console.log('OpenAI 연결이 종료되었습니다.');
        if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
        }
    });

    clientWs.on('close', () => {
        console.log('클라이언트 연결이 종료되었습니다.');
        if (openaiWs.readyState === WebSocket.OPEN) {
            openaiWs.close();
        }
    });
});

// 서버 시작
server.listen(PORT, () => {
    console.log(`🚀 음성 에이전트 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📡 WebSocket: ws://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);

    if (!process.env.OPENAI_API_KEY) {
        console.warn('⚠️  경고: OPENAI_API_KEY가 설정되지 않았습니다!');
        console.warn('   .env 파일에 API 키를 추가해주세요.');
    }
});

// 에러 핸들링
process.on('uncaughtException', (error) => {
    console.error('처리되지 않은 예외:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('처리되지 않은 Promise 거부:', reason);
});
