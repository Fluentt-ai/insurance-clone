// 탭 전환 기능
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function() {
        // 모든 탭 비활성화
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        // 선택된 탭 활성화
        this.classList.add('active');
        const targetId = this.getAttribute('data-tab');
        document.getElementById(targetId).classList.add('active');

        // 페이지 상단으로 스크롤
        window.scrollTo({ top: 300, behavior: 'smooth' });
    });
});

// 생년월일 입력 검증
document.getElementById('birthdate')?.addEventListener('input', function(e) {
    // 숫자만 입력 가능
    this.value = this.value.replace(/[^0-9]/g, '');

    // 8자리 제한
    if (this.value.length > 8) {
        this.value = this.value.slice(0, 8);
    }

    // 유효성 검사
    if (this.value.length === 8) {
        const year = parseInt(this.value.substring(0, 4));
        const month = parseInt(this.value.substring(4, 6));
        const day = parseInt(this.value.substring(6, 8));

        const currentYear = new Date().getFullYear();

        if (year < 1900 || year > currentYear) {
            this.setCustomValidity('올바른 연도를 입력하세요.');
        } else if (month < 1 || month > 12) {
            this.setCustomValidity('올바른 월을 입력하세요.');
        } else if (day < 1 || day > 31) {
            this.setCustomValidity('올바른 일을 입력하세요.');
        } else {
            this.setCustomValidity('');
        }
    }
});

// 보험료 계산
function calculatePremium() {
    const birthdate = document.getElementById('birthdate').value;
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    const planType = document.querySelector('input[name="planType"]:checked')?.value;
    const vehicle = document.querySelector('input[name="vehicle"]:checked')?.value;
    const occupation = document.getElementById('occupation').value;

    // 입력 검증
    if (!birthdate || birthdate.length !== 8) {
        alert('생년월일을 정확히 입력해주세요. (8자리)');
        return;
    }

    if (!occupation) {
        alert('직업을 선택해주세요.');
        return;
    }

    // 나이 계산
    const year = parseInt(birthdate.substring(0, 4));
    const currentYear = new Date().getFullYear();
    const age = currentYear - year;

    if (age < 15 || age > 70) {
        alert('가입 가능 연령은 만 15세 ~ 70세입니다.');
        return;
    }

    // 보험료 계산 (간단한 시뮬레이션)
    let basePremium = 20000;

    // 나이에 따른 보험료
    if (age >= 30 && age < 40) {
        basePremium = gender === 'male' ? 19009 : 33374;
    } else if (age >= 40 && age < 50) {
        basePremium = gender === 'male' ? 39464 : 53550;
    } else if (age >= 50 && age < 60) {
        basePremium = gender === 'male' ? 78230 : 89120;
    } else if (age >= 60) {
        basePremium = gender === 'male' ? 125340 : 132680;
    }

    // 갱신형/비갱신형 조정
    if (planType === 'non-renewable') {
        basePremium *= 1.3;
    }

    // 운행차량에 따른 조정
    if (vehicle === 'commercial') {
        basePremium *= 1.1;
    }

    // 결과 표시
    const premium = Math.round(basePremium);
    document.getElementById('monthlyPremium').textContent = premium.toLocaleString() + '원';
    document.getElementById('premiumResult').style.display = 'block';

    // 결과 영역으로 스크롤
    document.getElementById('premiumResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// 직업 검색 모달 열기
function openOccupationModal() {
    document.getElementById('occupationModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// 직업 검색 모달 닫기
function closeOccupationModal() {
    document.getElementById('occupationModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// 직업 선택
function selectOccupation(occupation) {
    document.getElementById('occupation').value = occupation;
    closeOccupationModal();
}

// 직업 검색
function searchOccupation() {
    const searchTerm = document.getElementById('occupationSearch').value.toLowerCase();
    const options = document.querySelectorAll('.occupation-option');

    options.forEach(option => {
        const text = option.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            option.style.display = 'block';
        } else {
            option.style.display = 'none';
        }
    });
}

// 최근 계산 불러오기
function loadRecent() {
    const savedData = localStorage.getItem('recentCalculation');

    if (savedData) {
        const data = JSON.parse(savedData);
        document.getElementById('birthdate').value = data.birthdate;
        document.querySelector(`input[name="gender"][value="${data.gender}"]`).checked = true;
        document.querySelector(`input[name="planType"][value="${data.planType}"]`).checked = true;
        document.querySelector(`input[name="vehicle"][value="${data.vehicle}"]`).checked = true;
        document.getElementById('occupation').value = data.occupation;

        alert('최근 계산 정보를 불러왔습니다.');
    } else {
        alert('저장된 계산 정보가 없습니다.');
    }
}

// 계산 정보 저장
function saveCalculation() {
    const data = {
        birthdate: document.getElementById('birthdate').value,
        gender: document.querySelector('input[name="gender"]:checked')?.value,
        planType: document.querySelector('input[name="planType"]:checked')?.value,
        vehicle: document.querySelector('input[name="vehicle"]:checked')?.value,
        occupation: document.getElementById('occupation').value
    };

    localStorage.setItem('recentCalculation', JSON.stringify(data));
}

// 보험료 계산 시 정보 저장
const originalCalculate = calculatePremium;
calculatePremium = function() {
    saveCalculation();
    originalCalculate();
};

// 가입 신청
function applyInsurance() {
    alert('가입 신청 페이지로 이동합니다.\n\n실제 가입은 본인 확인 및 건강 고지 절차가 필요합니다.');
    // 실제 구현 시 가입 페이지로 이동
    // window.location.href = '/apply';
}

// 채팅 상담
function openChat() {
    alert('채팅 상담 창을 엽니다.\n\n평일 09:00 ~ 18:00 운영\n실시간 상담원 연결');
    // 실제 구현 시 채팅 위젯 열기
}

// 무료 상담 신청
function openConsultation() {
    alert('무료 상담 신청 양식을 엽니다.\n\n희망 상담 시간을 선택하시면\n상담원이 연락드립니다.');
    // 실제 구현 시 상담 신청 폼 열기
}

// 모달 외부 클릭 시 닫기
window.addEventListener('click', function(event) {
    const modal = document.getElementById('occupationModal');
    if (event.target === modal) {
        closeOccupationModal();
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeOccupationModal();
    }
});

// 직업 검색 입력 시 실시간 검색
document.getElementById('occupationSearch')?.addEventListener('input', searchOccupation);

// 페이지 로드 시 애니메이션
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

// 스크롤 애니메이션
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 애니메이션 대상 요소 관찰
document.querySelectorAll('.feature-card, .step, .coverage-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// 부드러운 스크롤
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// 플로팅 버튼 스크롤에 따라 표시/숨김
let lastScroll = 0;
window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;
    const floatingButtons = document.querySelector('.floating-buttons');

    if (currentScroll > 300) {
        floatingButtons.style.opacity = '1';
        floatingButtons.style.pointerEvents = 'auto';
    } else {
        floatingButtons.style.opacity = '0';
        floatingButtons.style.pointerEvents = 'none';
    }

    lastScroll = currentScroll;
});

// 초기 플로팅 버튼 숨김
document.querySelector('.floating-buttons').style.opacity = '0';
document.querySelector('.floating-buttons').style.transition = 'opacity 0.3s ease';

// 음성 에이전트 위젯 제어
function openVoiceWidget() {
    const widget = document.getElementById('voiceAgentWidget');
    widget.classList.add('open');
}

function toggleVoiceWidget() {
    const widget = document.getElementById('voiceAgentWidget');
    widget.classList.toggle('open');
}

console.log('🏥 DB손해보험 건강보험 클론 페이지가 로드되었습니다.');
console.log('📌 이 페이지는 데모용으로 제작되었으며, 실제 보험 가입 기능은 포함되지 않습니다.');
console.log('🎤 음성 에이전트 기능이 추가되었습니다.');
