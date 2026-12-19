document.addEventListener("DOMContentLoaded", () => {
    const NEXT_PAGE_URL = "../page12eye/index.html";
    const TARGET_MOVED_COUNT = 5;

    const excavationItems = {
        ".item-2": [
            "https://d2w9rnfcy7mm78.cloudfront.net/54313276/original_21f70e0dd876ad2437138f1070e49933.png?1797255087?bc=0", // 1단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313278/original_36589d1ff4100fdd26463060c01e59cc.png?1797255088?bc=0", // 2단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313277/original_9e833cf050a5675d50e39e7ed0922701.png?1797255087?bc=0", // 3단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313279/original_9e663c7e33d6d7cd8f4092385aa3fc51.png?1797255088?bc=0"  // 4단계
        ],
        ".item-3": [
            "https://d2w9rnfcy7mm78.cloudfront.net/54313291/original_1edda8fcd1c37cde2176a21a59bea2b6.png?1797255146?bc=0", // 1단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313292/original_11f053e3e8e532c7c1a9bf15fb7c91b6.png?1797255146?bc=0", // 2단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313293/original_b31e50dcf3612ab4c7ab138ced7bf533.png?1797255147?bc=0", // 3단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313294/original_512cc6969feaf477a02ded572e2dc692.png?1797255147?bc=0", // 4단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313295/original_5c245756b8d4e9b532ce736a55b3df28.png?1797255148?bc=0", // 5단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313296/original_dfecfaaec260cb33d5a02b0a6d70191f.png?1797255148?bc=0"  // 6단계
        ],
        ".item-4": [
            "https://d2w9rnfcy7mm78.cloudfront.net/54313302/original_6fb60c72a6b0ca6ce149d9ac4f6786d4.png?1797255172?bc=0", // 1단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313304/original_c43e29a7db5af3c86b17d8ff9376718e.png?1797255173?bc=0", // 2단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313305/original_2a92c7fb154783f564d6647022cbaf3c.png?1797255173?bc=0", // 3단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313303/original_3887580b43cf533a68c864c0afa84db2.png?1797255172?bc=0"  // 4단계
        ],
        ".item-5": [
            "https://d2w9rnfcy7mm78.cloudfront.net/54313318/original_56b9948158a945bfb04bde5bfa3477d0.png?1797255230?bc=0", // 1단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313322/original_2b05b67a3553b0575c6f16e3eed2a0ba.png?1797255232?bc=0", // 2단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313321/original_5a33bcc1f9f1f6a96001e68837bc5271.png?1797255231?bc=0", // 3단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313319/original_560ecf6364c108d3722575b7e4629f71.png?1797255231?bc=0", // 4단계
            "https://d2w9rnfcy7mm78.cloudfront.net/54313320/original_9da85aac25fa6cb6acfe5631ad7c0d2a.png?1797255231?bc=0"  // 5단계
        ]
    };

    const directFlyItems = [
        ".item-1",
        ".item-8",
        ".item-7",
        ".item-6",
        ".item-9",
        ".item-11",
        ".item-12"
    ];

    let movedCount = 0;
    let isNavigating = false;

    const triggerNextPageIfReady = (el) => {
        if (isNavigating || movedCount < TARGET_MOVED_COUNT) return;
        isNavigating = true;

        // 해당 요소의 CSS transition duration(초 단위)을 읽어 이동 완료 후 넘어가도록 계산
        const transitionDurationSec = parseFloat(getComputedStyle(el).transitionDuration) || 1.5;
        const waitMs = Math.round(transitionDurationSec * 1000) + 1000;

        setTimeout(() => {
            window.location.href = NEXT_PAGE_URL;
        }, waitMs);
    };

    const flyToRightArea = (el) => {
        const rect = el.getBoundingClientRect();
        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;

        const randomRightOffset = Math.random() * 300;
        const targetRightEdge = viewportW - randomRightOffset;
        const targetLeft = Math.max(20, targetRightEdge - rect.width);

        const minTop = Math.max(80, viewportH * 0.1);
        const maxTop = Math.max(minTop + 40, viewportH * 0.9 - rect.height);
        const targetTop = minTop + Math.random() * (maxTop - minTop);

        const deltaX = targetLeft - rect.left;
        const deltaY = targetTop - rect.top;

        movedCount += 1;

        requestAnimationFrame(() => {
            el.style.setProperty("--move-x", `${deltaX.toFixed(1)}px`);
            el.style.setProperty("--move-y", `${deltaY.toFixed(1)}px`);
            el.classList.add("is-excavated");
        });

        triggerNextPageIfReady(el);
    };

    // 1) 단계별 탈락 후 이동하는 아이템 (item-2 ~ 5)
    Object.entries(excavationItems).forEach(([selector, stages]) => {
        const el = document.querySelector(selector);
        if (!el || stages.length === 0) return;

        stages.forEach((url) => {
            const preloadImg = new Image();
            preloadImg.src = url;
        });

        let currentStage = -1;
        let movedToRight = false;

        el.addEventListener("click", (e) => {
            e.stopPropagation();

            if (currentStage < stages.length - 1) {
                currentStage += 1;
                el.src = stages[currentStage];

                if (currentStage === stages.length - 1 && !movedToRight) {
                    movedToRight = true;
                    setTimeout(() => flyToRightArea(el), 220);
                }
            }
        });
    });

    // 2) 클릭 즉시 오른쪽으로 이동하는 아이템 (item-1, 8, 7, 6, 9, 11, 12)
    directFlyItems.forEach((selector) => {
        const el = document.querySelector(selector);
        if (!el) return;

        let movedToRight = false;

        el.addEventListener("click", (e) => {
            e.stopPropagation();
            if (movedToRight) return;
            movedToRight = true;
            flyToRightArea(el);
        });
    });
});