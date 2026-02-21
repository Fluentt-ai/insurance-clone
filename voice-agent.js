// 음성 에이전트 클라이언트
class VoiceAgent {
    constructor(serverUrl = 'ws://localhost:3001') {
        this.serverUrl = serverUrl;
        this.ws = null;
        this.audioContext = null;
        this.mediaStream = null;
        this.audioWorklet = null;
        this.isConnected = false;
        this.isRecording = false;

        // UI 요소
        this.statusElement = document.getElementById('voiceAgentStatus');
        this.transcriptElement = document.getElementById('voiceTranscript');
        this.toggleButton = document.getElementById('toggleVoiceAgent');
    }

    // 초기화
    async initialize() {
        try {
            // AudioContext 생성
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: 24000
            });

            console.log('음성 에이전트 초기화 완료');
            this.updateStatus('준비 완료', 'ready');
        } catch (error) {
            console.error('음성 에이전트 초기화 실패:', error);
            this.updateStatus('초기화 실패', 'error');
        }
    }

    // 서버 연결
    async connect() {
        try {
            this.updateStatus('연결 중...', 'connecting');

            // WebSocket 연결
            this.ws = new WebSocket(this.serverUrl);

            this.ws.onopen = () => {
                console.log('서버에 연결되었습니다.');
                this.isConnected = true;
                this.updateStatus('연결됨', 'connected');
                this.startRecording();
            };

            this.ws.onmessage = async (event) => {
                await this.handleServerMessage(event.data);
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket 에러:', error);
                this.updateStatus('연결 오류', 'error');
            };

            this.ws.onclose = () => {
                console.log('서버 연결이 종료되었습니다.');
                this.isConnected = false;
                this.updateStatus('연결 종료', 'disconnected');
                this.stopRecording();
            };

        } catch (error) {
            console.error('서버 연결 실패:', error);
            this.updateStatus('연결 실패', 'error');
        }
    }

    // 서버 메시지 처리
    async handleServerMessage(data) {
        try {
            const message = JSON.parse(data);

            switch (message.type) {
                case 'session.created':
                    console.log('세션이 생성되었습니다:', message);
                    break;

                case 'session.updated':
                    console.log('세션이 업데이트되었습니다:', message);
                    break;

                case 'conversation.item.created':
                    console.log('대화 항목 생성:', message);
                    break;

                case 'response.audio.delta':
                    // 오디오 청크 재생
                    await this.playAudioChunk(message.delta);
                    break;

                case 'response.audio_transcript.delta':
                    // 텍스트 업데이트
                    this.updateTranscript(message.delta, 'assistant');
                    break;

                case 'conversation.item.input_audio_transcription.completed':
                    // 사용자 음성 전사 완료
                    this.updateTranscript(message.transcript, 'user');
                    break;

                case 'response.done':
                    console.log('응답 완료:', message);
                    break;

                case 'error':
                    console.error('서버 에러:', message);
                    this.updateStatus('오류 발생', 'error');
                    break;

                default:
                    // console.log('기타 메시지:', message.type);
                    break;
            }
        } catch (error) {
            // Binary data (audio)는 그냥 재생
            if (data instanceof Blob) {
                await this.playAudioBlob(data);
            }
        }
    }

    // 녹음 시작
    async startRecording() {
        try {
            // 마이크 접근 권한 요청
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    sampleRate: 24000,
                    echoCancellation: true,
                    noiseSuppression: true
                }
            });

            // AudioWorklet 설정
            const source = this.audioContext.createMediaStreamSource(this.mediaStream);
            const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

            processor.onaudioprocess = (e) => {
                if (this.isRecording && this.ws && this.ws.readyState === WebSocket.OPEN) {
                    const inputData = e.inputBuffer.getChannelData(0);
                    const pcm16 = this.floatTo16BitPCM(inputData);

                    // 오디오 데이터를 서버로 전송
                    const message = {
                        type: 'input_audio_buffer.append',
                        audio: this.arrayBufferToBase64(pcm16.buffer)
                    };
                    this.ws.send(JSON.stringify(message));
                }
            };

            source.connect(processor);
            processor.connect(this.audioContext.destination);

            this.audioWorklet = processor;
            this.isRecording = true;
            this.updateStatus('녹음 중', 'recording');

            console.log('녹음을 시작했습니다.');
        } catch (error) {
            console.error('녹음 시작 실패:', error);
            this.updateStatus('마이크 접근 실패', 'error');
            alert('마이크 접근 권한이 필요합니다.');
        }
    }

    // 녹음 중지
    stopRecording() {
        if (this.audioWorklet) {
            this.audioWorklet.disconnect();
            this.audioWorklet = null;
        }

        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        this.isRecording = false;
        this.updateStatus('녹음 중지', 'stopped');
        console.log('녹음을 중지했습니다.');
    }

    // 오디오 청크 재생
    async playAudioChunk(base64Audio) {
        try {
            const audioData = this.base64ToArrayBuffer(base64Audio);
            const pcm16 = new Int16Array(audioData);
            const float32 = new Float32Array(pcm16.length);

            // PCM16 to Float32 변환
            for (let i = 0; i < pcm16.length; i++) {
                float32[i] = pcm16[i] / 32768.0;
            }

            // AudioBuffer 생성
            const audioBuffer = this.audioContext.createBuffer(1, float32.length, 24000);
            audioBuffer.getChannelData(0).set(float32);

            // 재생
            const source = this.audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.audioContext.destination);
            source.start();

        } catch (error) {
            console.error('오디오 재생 실패:', error);
        }
    }

    // 연결 해제
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.stopRecording();
        this.updateStatus('연결 해제', 'disconnected');
    }

    // 토글 (연결/해제)
    toggle() {
        if (this.isConnected) {
            this.disconnect();
        } else {
            this.connect();
        }
    }

    // 상태 업데이트
    updateStatus(message, status) {
        if (this.statusElement) {
            this.statusElement.textContent = message;
            this.statusElement.className = `voice-status ${status}`;
        }
    }

    // 대화 내용 업데이트
    updateTranscript(text, role) {
        if (this.transcriptElement && text) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `transcript-message ${role}`;
            messageDiv.innerHTML = `
                <span class="role">${role === 'user' ? '나' : 'AI 상담원'}:</span>
                <span class="text">${text}</span>
            `;
            this.transcriptElement.appendChild(messageDiv);
            this.transcriptElement.scrollTop = this.transcriptElement.scrollHeight;
        }
    }

    // Float32Array를 Int16Array(PCM16)로 변환
    floatTo16BitPCM(float32Array) {
        const pcm16 = new Int16Array(float32Array.length);
        for (let i = 0; i < float32Array.length; i++) {
            const s = Math.max(-1, Math.min(1, float32Array[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return pcm16;
    }

    // ArrayBuffer를 Base64로 변환
    arrayBufferToBase64(buffer) {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }

    // Base64를 ArrayBuffer로 변환
    base64ToArrayBuffer(base64) {
        const binaryString = window.atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }
}

// 전역 인스턴스
let voiceAgent = null;

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    // 백엔드 서버 URL 설정
    const serverUrl = window.location.hostname === 'localhost'
        ? 'ws://localhost:3001'
        : null; // 프로덕션 백엔드 URL이 설정되지 않음

    if (!serverUrl && window.location.hostname !== 'localhost') {
        // 프로덕션에서 백엔드가 설정되지 않은 경우
        const toggleButton = document.getElementById('toggleVoiceAgent');
        if (toggleButton) {
            toggleButton.addEventListener('click', () => {
                alert('🚧 음성 에이전트 서비스 준비 중입니다.\n\n백엔드 서버가 아직 배포되지 않았습니다.\n로컬 환경에서 사용하시려면:\n\n1. server 폴더에서 npm install\n2. .env 파일에 OPENAI_API_KEY 설정\n3. npm start로 서버 실행\n4. http://localhost:3000 에서 접속');
            });
        }
        console.warn('⚠️ 음성 에이전트: 백엔드 서버가 설정되지 않았습니다.');
        return;
    }

    voiceAgent = new VoiceAgent(serverUrl);
    voiceAgent.initialize();

    // 토글 버튼 이벤트
    const toggleButton = document.getElementById('toggleVoiceAgent');
    if (toggleButton) {
        toggleButton.addEventListener('click', () => {
            voiceAgent.toggle();
            toggleButton.textContent = voiceAgent.isConnected ? '음성 상담 종료' : '음성 상담 시작';
        });
    }
});
