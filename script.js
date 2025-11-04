document.addEventListener('DOMContentLoaded', () => {

    /* ----- 1. 변수 선언 및 초기화 ----- */
    const indicator = document.getElementById('scroll-indicator');
    const bgImage = document.querySelector('.bg-image');
    const contentContainer = document.querySelector('.content-container');
    const triggerButtons = document.querySelectorAll('.image-trigger-button');
    const miniMap = document.querySelector('.mini-map');
    const mapMarkers = document.querySelectorAll('.mini-map-marker');
    const imagePanel = document.getElementById('image-panel');
    const closeButton = document.getElementById('close-panel');
    const panelImage = document.getElementById('panel-image');
    const panelDescription = document.getElementById('panel-description');
    
    // **[추가된 부분]** 타이머 관련 요소 변수
    const dryTimerContainer = document.getElementById('dry-timer-container');
    const dryTimerCircle = document.getElementById('dry-timer-circle');

    // ✅ [수정] 오리 관련 요소 변수 (4마리 분리)
    const boy = document.getElementById('flying-boy'); 
    const girl = document.getElementById('flying-girl'); 
    // Duck 4마리 추가
    const duck1 = document.getElementById('flying-duck-1'); 
    const duck2 = document.getElementById('flying-duck-2'); 
    const duck3 = document.getElementById('flying-duck-3'); 
    const duck4 = document.getElementById('flying-duck-4'); 
    
    const grandfather = document.getElementById('flying-grandfather'); 
    
    let ticking = false;
    let panelTimeoutId; // 💡 새로운 전역 변수: 자동 닫힘 타이머 ID

    /* ----- 2. 미니맵 마커 위치 설정 (유지) ----- */
    function initializeMapMarkers() {
        const mapWidth = miniMap.clientWidth;
        const mapHeight = miniMap.clientHeight;

        triggerButtons.forEach(button => {
            const marker = document.querySelector(`.mini-map-marker[data-target="${button.id}"]`);
            if (!marker) return;

            const computedStyle = window.getComputedStyle(button);
            const topPercent = parseFloat(computedStyle.top);
            const leftPercent = parseFloat(computedStyle.left);

            marker.style.top = (mapHeight * topPercent / 100) + 'px';
            marker.style.left = (mapWidth * leftPercent / 100) + 'px';
        });

        updateIndicator();
    }

    /* ----- 3. 스크롤 위치에 따른 마커 강조 및 인디케이터 업데이트 (수정: 모든 오리 스크롤 연동 로직) ----- */

    function checkVisibleTriggers() {
        const viewportTop = window.scrollY;

        mapMarkers.forEach(marker => {
            const trigger = document.getElementById(marker.dataset.target);
            if (!trigger) return;

            // 트리거의 위치 계산: content-container 오프셋 + 웅덩이의 content-container 내부 위치
            const triggerCenter = contentContainer.offsetTop + trigger.offsetTop + (trigger.offsetHeight / 2);

            // 뷰포트의 중간 영역(30% ~ 70%)에 들어왔는지 확인
            const activationZoneTop = viewportTop + (window.innerHeight * 0.3);
            const activationZoneBottom = viewportTop + (window.innerHeight * 0.7);

            if (triggerCenter >= activationZoneTop && triggerCenter <= activationZoneBottom) {
                 marker.classList.add('active');
            } else {
                 marker.classList.remove('active');
            }
        });
    }

    function updateIndicator() {
        const totalHeight = document.documentElement.scrollHeight;
        const viewportHeight = window.innerHeight;
        const scrollTop = window.scrollY;

        if (totalHeight <= viewportHeight) {
             indicator.style.height = '0%';
             return;
        }

        const contentScrollableHeight = totalHeight - viewportHeight;
        const mapHeight = miniMap.clientHeight;

        // 1. 인디케이터 높이 계산
        const mainImageHeight = bgImage.offsetHeight;
        const indicatorHeightRatio = window.innerHeight / mainImageHeight;
        const indicatorHeight = mapHeight * indicatorHeightRatio;

        // 2. 인디케이터 상단 위치 계산 및 보정
        const indicatorTop = (scrollTop / contentScrollableHeight) * (mapHeight - indicatorHeight);
        const correctedTop = Math.min(indicatorTop, mapHeight - indicatorHeight);


        indicator.style.height = indicatorHeight + 'px';
        indicator.style.top = correctedTop + 'px';

        checkVisibleTriggers();
        
        // ✅ [수정] 모든 비행체 스크롤 연동 로직
        if (bgImage && (boy || girl || duck1 || duck2 || duck3 || duck4 || grandfather)) { 
            // 배경 이미지의 현재 transform: translateY() 값 가져오기
            const bgTransformStyle = window.getComputedStyle(bgImage).transform;
            let bgOffsetY = 0;
            if (bgTransformStyle && bgTransformStyle !== 'none') {
                // 'matrix(a, b, c, d, tx, ty)'에서 ty (Y축 이동 값) 추출 (index 5)
                const matrix = bgTransformStyle.match(/matrix.*\((.+)\)/);
                if (matrix && matrix[1]) {
                    // matrix(scaleX, skewY, skewX, scaleY, translateX, translateY)
                    // index 5 (ty, translateY 값)
                    bgOffsetY = parseFloat(matrix[1].split(', ')[5]); 
                }
            }
            
            const containerHeight = contentContainer.clientHeight;

            // flying-boy 위치 업데이트 (top: 30%)
            if (boy) {
                const initialTop = containerHeight * 0.3; 
                boy.style.top = `${initialTop + bgOffsetY}px`;
            }

            // flying-girl 위치 업데이트 (top: 70%)
            if (girl) {
                const initialTopGirl = containerHeight * 0.7; 
                girl.style.top = `${initialTopGirl + bgOffsetY}px`;
            }
            
            // flying-duck-1 위치 업데이트 (top: 44%)
            if (duck1) {
                const initialTopDuck = containerHeight * 0.14; 
                duck1.style.top = `${initialTopDuck + bgOffsetY}px`;
            }
            
            // flying-duck-2 위치 업데이트 (top: 42%)
            if (duck2) {
                const initialTopDuck = containerHeight * 0.12; 
                duck2.style.top = `${initialTopDuck + bgOffsetY}px`;
            }
            
            // flying-duck-3 위치 업데이트 (top: 46%)
            if (duck3) {
                const initialTopDuck = containerHeight * 0.16; 
                duck3.style.top = `${initialTopDuck + bgOffsetY}px`;
            }
            
            // flying-duck-4 위치 업데이트 (top: 48%)
            if (duck4) {
                const initialTopDuck = containerHeight * 0.18; 
                duck4.style.top = `${initialTopDuck + bgOffsetY}px`;
            }


            // flying-grandfather 스크롤 연동 (top: 55%)
            if (grandfather) {
                const initialTopGrandfather = containerHeight * 0.55; 
                grandfather.style.top = `${initialTopGrandfather + bgOffsetY}px`;
            }
        }

        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(updateIndicator);
            ticking = true;
        }
    }

    /* ----- 4. 웅덩이 클릭 시 자동 스크롤 이동, 물결, 클릭 애니메이션, 자동 닫힘 추가 (수정됨!) ----- */
    function setupAutoScroll() {
        triggerButtons.forEach(button => {
            button.addEventListener('click', (event) => {

                // 1. 기존 타이머 취소 (새 버튼 클릭 시)
                clearTimeout(panelTimeoutId);

                // 2. 클릭된 웅덩이에 active 클래스 추가 (물결 애니메이션 시작)
                triggerButtons.forEach(b => b.classList.remove('active'));
                button.classList.add('active');

                // 3. 스크롤 위치 계산 (content-container의 오프셋 반영)
                const containerTopOffset = contentContainer.offsetTop;
                const targetScrollPosition = containerTopOffset + button.offsetTop - (window.innerHeight / 2) + (button.offsetHeight / 2);

                window.scrollTo({
                    top: targetScrollPosition,
                    behavior: 'smooth'
                });

                // 4. 애니메이션 종료 후 클래스 제거
                setTimeout(() => {
                    button.classList.remove('active');
                }, 800);
                
                // 💡 [추가된 핵심 로직] 웅덩이 클릭 시 3콤마 애니메이션 실행 
                const x = event.pageX; // 클릭 위치 X (문서 전체 기준)
                const y = event.pageY; // 클릭 위치 Y (문서 전체 기준)
                
                const clickEffect = document.createElement('div');
                clickEffect.classList.add('click-effect');
                const clickFlap = document.createElement('div');
                clickFlap.classList.add('click-flap');
                
                clickEffect.style.left = `${x}px`;
                clickEffect.style.top = `${y}px`;
                
                clickEffect.appendChild(clickFlap);
                document.body.appendChild(clickEffect); 

                setTimeout(() => {
                    clickEffect.remove();
                }, 1500); // 1.5초 후 제거


                // 5. 정보 패널 열기
                const imgSrc = button.dataset.imageSrc;
                const imgDesc = button.dataset.description;
                panelImage.src = imgSrc;
                panelDescription.textContent = imgDesc;
                imagePanel.classList.remove('hidden');

                // **[수정된 부분]** 타이머 애니메이션 실행 로직
                // 1. 기존 애니메이션 클래스 제거
                dryTimerContainer.classList.remove('running');
                // 2. opacity를 1로 직접 설정하여 초기 상태로 강제 리셋
                dryTimerCircle.style.opacity = '1';
                // 3. 애니메이션 클래스 다시 추가하여 5초 타이머 시작 (fade-out 애니메이션)
                dryTimerContainer.classList.add('running');


                // 💡 5초 후 자동 닫힘 타이머 설정
                panelTimeoutId = setTimeout(() => {
                    imagePanel.classList.add('hidden');
                    // **[추가]** 자동 닫힘 후 애니메이션 클래스 제거 (다음 실행을 위해 초기화)
                    dryTimerContainer.classList.remove('running');
                }, 5000); // 5000ms = 5초
            });
        });
    }

    /* ----- 5. 패널 닫기 로직 (수정: 수동 닫힘 시 타이머 취소 + 애니메이션 초기화) ----- */
    closeButton.addEventListener('click', () => {
        imagePanel.classList.add('hidden');
        // 💡 수동으로 닫을 경우 자동 닫힘 타이머 취소
        clearTimeout(panelTimeoutId);
        // **[수정]** 수동 닫힘 시 애니메이션 클래스 제거 및 opacity 초기화
        dryTimerContainer.classList.remove('running');
        dryTimerCircle.style.opacity = '1'; // 다시 불투명하게 만듦
    });

    
    /* ----- 6. 마우스 클릭 위치에 3콤마 애니메이션 생성 로직 - ✅ 삭제됨 (섹션 4로 통합됨) */
    // document.body.addEventListener('click', (event) => { ... });

    
    /* ----- 7. 초기 실행 (유지) ----- */
    if (bgImage.complete) {
        initializeMapMarkers();
    } else {
        bgImage.onload = initializeMapMarkers;
    }

    window.addEventListener('scroll', onScroll);
    window.addEventListener('resize', initializeMapMarkers);
    setupAutoScroll();
});
script.js