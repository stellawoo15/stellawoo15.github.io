document.addEventListener("DOMContentLoaded", () => {
    const NEXT_PAGE_URL = "../page13vanish/index.html";

    const mask = document.querySelector(".eye-lineup-mask");
    const lineup = document.querySelector(".eye-lineup");
    const moon = document.querySelector(".eye-item--2");
    const eyeText = document.querySelector(".eye-text");
    const eyeTextAfter = document.querySelector(".eye-text-after");
    const eyeTextFinal = document.querySelector(".eye-text-final");
    if (!mask || !lineup) return;

    const stepPx = 40; // 한 번에 이동할 거리
    const stepInterval = 400; // 각 이동 간격(ms)

    const rawStartX = -window.innerWidth;
    const totalSteps = Math.max(1, Math.ceil(Math.abs(rawStartX) / stepPx));
    const startX = -(totalSteps * stepPx);

    let currentStep = 0;
    lineup.style.transform = `translateX(${startX}px)`;

    requestAnimationFrame(() => {
        lineup.classList.add("is-visible");
    });

    const allDissolvedMs = 12320; // --5의 dissolvePoof(11s + 1.32s)가 끝나는 시점
    const afterDissolveWaitMs = 1700; // 모두 소멸한 뒤 추가 대기 시간(3초)
    let moonTriggered = false;
    let isNavigating = false;

    if (moon) {
        moon.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!moonTriggered || isNavigating) return;
            isNavigating = true;
            window.location.href = NEXT_PAGE_URL;
        });
    }

    const triggerMoonCenterMove = () => {
        if (!moon || moonTriggered) return;
        moonTriggered = true;

        const nextMoonSrc = "https://d2w9rnfcy7mm78.cloudfront.net/54277581/original_955a87075897a51b20667785ac7d79a2.png?1797149975?bc=0";

        if (eyeTextAfter) {
            eyeTextAfter.classList.remove("is-visible");
            eyeTextAfter.classList.add("is-hiding");
        }

        const moveToCenter = () => {
            const rect = moon.getBoundingClientRect();
            const currentCenterX = rect.left + rect.width / 2;
            const currentCenterY = rect.top + rect.height / 2;

            const viewportCenterX = window.innerWidth / 2;
            const viewportCenterY = window.innerHeight / 2;

            const deltaX = viewportCenterX - currentCenterX;
            const deltaY = viewportCenterY - currentCenterY;

            moon.style.setProperty("--fly-x", `${deltaX}px`);
            moon.style.setProperty("--fly-y", `${deltaY}px`);
            moon.classList.add("is-selected");

            // 중앙 이동 애니메이션(0.85s)이 완전히 끝난 시점으로부터 1초(1000ms) 후 등장
            const moveDurationMs = Math.round((parseFloat(getComputedStyle(moon).transitionDuration) || 0.85) * 1000);
            setTimeout(() => {
                if (eyeTextFinal) {
                    eyeTextFinal.classList.add("is-visible");
                }
                if (moon) {
                    moon.classList.add("is-hint-pulse");
                }
            }, moveDurationMs + 1000);
        };

        if (moon.src === nextMoonSrc || moon.complete) {
            moon.src = nextMoonSrc;
            requestAnimationFrame(moveToCenter);
        } else {
            moon.onload = () => {
                moveToCenter();
            };
            moon.src = nextMoonSrc;
        }
    };

    const timer = setInterval(() => {
        currentStep += 1;
        const nextX = Math.min(0, startX + currentStep * stepPx);
        lineup.style.transform = `translateX(${nextX}px)`;

        if (nextX >= 0 || currentStep >= totalSteps) {
            lineup.style.transform = "translateX(0px)";
            clearInterval(timer);

            setTimeout(() => {
                mask.classList.add("is-dropping");

                // eye-item들의 낙하/이동이 완료된 뒤 텍스트 교체
                setTimeout(() => {
                    if (eyeText) eyeText.classList.add("is-fading-out");
                    if (eyeTextAfter) eyeTextAfter.classList.add("is-visible");
                }, 5900);

                // --1, --3, --4, --5가 모두 소멸한 시점(12.32s)으로부터 3초 뒤 이동 시작
                setTimeout(triggerMoonCenterMove, allDissolvedMs + afterDissolveWaitMs);
            }, 350);
        }
    }, stepInterval);
});