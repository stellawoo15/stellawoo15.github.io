document.addEventListener("DOMContentLoaded", () => {
    const container = document.querySelector(".finalimage");
    const img = container ? container.querySelector("img") : null;
    const stage = document.querySelector(".epilogue-stage");
    const finishBtn = stage ? stage.querySelector(".epilogue-finish") : null;
    if (!container || !img || !stage) return;

    const STEP_PX = 80;
    const INTERVAL_MS = 1000;
    const AFTER_VANISH_DELAY_MS = 0;
    const STEP_INTERVAL_MS = 4500;
    const BOWL_ADVANCE_MS = 3000;         // 갈색 도상 앞당김 시간
    const CLOUD_ADVANCE_MS = 2000;        // 구름/텍스트 간격 앞당김 시간
    const BOWL_VANISH_EXTRA_MS = 1000;    // 도상 소멸 추가 지연
    const OUTRO_DELAY_MS = 1200;          // 도상 소멸 후 말풍선 퇴장 전 대기
    const FINISH_AFTER_CLOSE_MS = 1000;   // 말풍선 사라진 뒤 <섬 탐방 마치기> 등장 대기

    let currentOffset = 0;
    let timerId = null;
    let earlyBowlTimerId = null;
    let step2TimerId = null;
    let step3TimerId = null;
    let closeThoughtTimerId = null;
    let finishTimerId = null;
    let step1Shown = false;
    let sequenceScheduled = false;

    const scheduleRemainingSteps = () => {
        if (sequenceScheduled) return;
        sequenceScheduled = true;

        clearTimeout(step2TimerId);
        clearTimeout(step3TimerId);
        clearTimeout(closeThoughtTimerId);
        clearTimeout(finishTimerId);

        const step2Delay = Math.max(0, STEP_INTERVAL_MS - CLOUD_ADVANCE_MS);
        const step3Delay = step2Delay + STEP_INTERVAL_MS + BOWL_VANISH_EXTRA_MS;

        // 2단계: 구름/텍스트 등장
        step2TimerId = setTimeout(() => {
            stage.classList.remove("step-1");
            stage.classList.add("step-2");
        }, step2Delay);

        // 3단계: 갈색 도상 소멸 -> 말풍선 퇴장 -> 1초 뒤 마무리 문구 노출
        step3TimerId = setTimeout(() => {
            stage.classList.remove("step-2");
            stage.classList.add("step-3");

            closeThoughtTimerId = setTimeout(() => {
                stage.classList.add("is-closing");

                finishTimerId = setTimeout(() => {
                    stage.classList.add("is-finished");
                }, FINISH_AFTER_CLOSE_MS);
            }, OUTRO_DELAY_MS);
        }, step3Delay);
    };

    const showBowlStep = () => {
        if (step1Shown) return;
        step1Shown = true;
        stage.classList.add("is-active", "step-1");
        scheduleRemainingSteps();
    };

    const scheduleEpilogueAfterVanish = () => {
        setTimeout(() => {
            showBowlStep();
        }, AFTER_VANISH_DELAY_MS);
    };

    const scheduleEarlyBowl = () => {
        const imgHeight = img.getBoundingClientRect().height || img.naturalHeight || 0;
        if (!imgHeight) return;

        const totalSteps = Math.ceil(imgHeight / STEP_PX);
        const estimatedVanishMs = totalSteps * INTERVAL_MS;
        const earlyDelayMs = Math.max(0, estimatedVanishMs - BOWL_ADVANCE_MS);

        clearTimeout(earlyBowlTimerId);
        earlyBowlTimerId = setTimeout(showBowlStep, earlyDelayMs);
    };

    const applyVanishStep = () => {
        currentOffset += STEP_PX;

        const imgHeight = img.getBoundingClientRect().height || img.naturalHeight || 0;
        const clipTopPx = Math.min(currentOffset, imgHeight);

        img.style.transform = `translateY(-${currentOffset}px)`;
        img.style.clipPath = `inset(${clipTopPx}px 0px 0px 0px)`;
        img.style.webkitClipPath = `inset(${clipTopPx}px 0px 0px 0px)`;

        if (imgHeight > 0 && currentOffset >= imgHeight) {
            clearInterval(timerId);
            clearTimeout(earlyBowlTimerId);
            img.remove();
            container.remove();
            scheduleEpilogueAfterVanish();
        }
    };

    const startVanishing = () => {
        scheduleEarlyBowl();
        timerId = setInterval(applyVanishStep, INTERVAL_MS);
    };

    if (finishBtn) {
        finishBtn.addEventListener("click", () => {
            // 필요 시 이동할 경로로 교체 (예: window.location.href = "../index.html";)
            window.location.href = "../index.html";
        });
    }

    if (img.complete && img.naturalHeight > 0) {
        startVanishing();
    } else {
        img.addEventListener("load", startVanishing, { once: true });
    }
});
