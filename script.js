document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const screenWelcome = document.getElementById('screen-welcome');
    const screenQuiz = document.getElementById('screen-quiz');
    const screenResult = document.getElementById('screen-result');
    
    const btnStart = document.getElementById('btn-start');
    const btnRetry = document.getElementById('btn-retry');
    const answerBtns = document.querySelectorAll('.btn-answer');
    
    const questionText = document.getElementById('question-text');
    const currentQEl = document.getElementById('current-q');
    const totalQEl = document.getElementById('total-q');
    const progressBar = document.getElementById('progress-bar');
    
    // State
    let quizQuestions = [];
    let currentQuestionIndex = 0;
    let scores = {
        mukumi: 0,
        koukin: 0,
        tarumi: 0,
        shisei: 0
    };

    // Initialize
    function init() {
        // Shuffle questions for a more organic feel, or just use them sequentially
        // For diagnosis, sequential but slightly mixed is good, let's just shuffle them
        quizQuestions = [...diagnosticsData.questions].sort(() => Math.random() - 0.5);
        
        totalQEl.textContent = quizQuestions.length;
        
        btnStart.addEventListener('click', startQuiz);
        btnRetry.addEventListener('click', resetQuiz);
        
        answerBtns.forEach(btn => {
            btn.addEventListener('click', handleAnswer);
        });
    }

    function switchScreen(fromScreen, toScreen) {
        fromScreen.classList.remove('active');
        // small timeout to allow fade out
        setTimeout(() => {
            toScreen.classList.add('active');
            window.scrollTo(0, 0);
        }, 300);
    }

    function startQuiz() {
        switchScreen(screenWelcome, screenQuiz);
        showQuestion();
    }

    function showQuestion() {
        const q = quizQuestions[currentQuestionIndex];
        
        // Update UI
        questionText.classList.remove('fade-in');
        
        // Force reflow
        void questionText.offsetWidth;
        
        questionText.textContent = q.text;
        currentQEl.textContent = currentQuestionIndex + 1;
        
        // Formulate a slight fade in animation
        questionText.style.animation = 'none';
        setTimeout(() => {
            questionText.style.animation = 'slideUp 0.4s ease forwards';
        }, 10);
        
        // Update progress bar
        const progressPercent = ((currentQuestionIndex) / quizQuestions.length) * 100;
        progressBar.style.width = `${progressPercent}%`;
    }

    function handleAnswer(e) {
        const value = parseInt(e.target.getAttribute('data-value'));
        const currentQ = quizQuestions[currentQuestionIndex];
        
        // Add score
        scores[currentQ.type] += value;
        
        // Next question or result
        currentQuestionIndex++;
        
        // Button visual feedback
        e.target.style.transform = 'scale(0.95)';
        setTimeout(() => {
            e.target.style.transform = 'none';
            if (currentQuestionIndex < quizQuestions.length) {
                showQuestion();
            } else {
                progressBar.style.width = '100%';
                setTimeout(showResult, 500);
            }
        }, 150);
    }

    function showResult() {
        // Calculate predominant type
        // Find max score
        let maxScore = -1;
        let primaryType = '';
        
        const sortedTypes = Object.keys(scores).map(key => {
            return {
                id: key,
                score: scores[key],
                data: diagnosticsData.types[key]
            }
        }).sort((a, b) => b.score - a.score);
        
        const topResult = sortedTypes[0];
        
        // Populate Result UI
        document.getElementById('result-subtitle').textContent = topResult.data.subtitle;
        document.getElementById('result-title').textContent = topResult.data.name;
        
        const featuresList = document.getElementById('result-features-list');
        featuresList.innerHTML = '';
        topResult.data.features.forEach(feature => {
            const li = document.createElement('li');
            li.textContent = feature;
            featuresList.appendChild(li);
        });
        
        document.getElementById('result-description').textContent = topResult.data.description;
        document.getElementById('result-advice').textContent = topResult.data.advice;
        
        // Other types
        const otherList = document.getElementById('other-types-list');
        otherList.innerHTML = '';
        
        // Show other types if their score is greater than 0
        const secondaryTypes = sortedTypes.slice(1).filter(t => t.score > 0);
        
        if (secondaryTypes.length > 0) {
            document.getElementById('other-results').style.display = 'block';
            secondaryTypes.forEach(type => {
                const li = document.createElement('li');
                li.innerHTML = `<span>${type.data.name}</span> <span class="score-badge">傾向スコア: ${type.score}</span>`;
                otherList.appendChild(li);
            });
        } else {
            document.getElementById('other-results').style.display = 'none';
        }
        
        switchScreen(screenQuiz, screenResult);
    }

    function resetQuiz() {
        scores = { mukumi: 0, koukin: 0, tarumi: 0, shisei: 0 };
        currentQuestionIndex = 0;
        quizQuestions = [...quizQuestions].sort(() => Math.random() - 0.5);
        progressBar.style.width = '0%';
        switchScreen(screenResult, screenWelcome);
    }

    // Run Initialization
    init();
});
