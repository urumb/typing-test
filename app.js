class TypingTest {
    constructor() {
        // DOM elements
        this.textDisplay = document.getElementById('textDisplay');
        this.typingInput = document.getElementById('typingInput');
        this.wpmElement = document.getElementById('wpm');
        this.accuracyElement = document.getElementById('accuracy');
        this.cpmElement = document.getElementById('cpm');
        this.timerElement = document.getElementById('timer');
        this.errorsElement = document.getElementById('errors');
        this.progressBar = document.getElementById('progressBar');
        this.resultsModal = document.getElementById('resultsModal');
        
        // Buttons
        this.restartBtn = document.getElementById('restartBtn');
        this.newTextBtn = document.getElementById('newTextBtn');
        this.tryAgainBtn = document.getElementById('tryAgainBtn');
        this.newTestBtn = document.getElementById('newTestBtn');
        this.durationBtns = document.querySelectorAll('.duration-btn');
        
        // Test data
        this.commonWords = [
            "the", "of", "and", "a", "to", "in", "is", "you", "that", "it", "he", "was", "for", "on", "are", "as", "with", "his", "they", "I", "at", "be", "this", "have", "from", "or", "one", "had", "by", "word", "but", "not", "what", "all", "were", "we", "when", "your", "can", "said", "there", "each", "which", "she", "do", "how", "their", "if", "will", "up", "other", "about", "out", "many", "then", "them", "these", "so", "some", "her", "would", "make", "like", "into", "him", "has", "two", "more", "go", "no", "way", "could", "my", "than", "first", "been", "call", "who", "oil", "its", "now", "find", "long", "down", "day", "did", "get", "come", "made", "may", "part", "over", "new", "sound", "take", "only", "little", "work", "know", "place", "year", "live", "me", "back", "give", "most", "very", "after", "thing", "our", "just", "name", "good", "sentence", "man", "think", "say", "great", "where", "help", "through", "much", "before", "line", "right", "too", "mean", "old", "any", "same", "tell", "boy", "follow", "came", "want", "show", "also", "around", "form", "three", "small", "set", "put", "end", "why", "again", "turn", "here", "off", "went", "well", "big", "write", "need", "such", "because", "ask", "men", "read", "left", "number", "red", "love", "data", "feel", "high", "point", "type", "part", "hand", "student", "play", "change", "spell", "away", "animal", "house", "page", "letter", "mother", "answer", "found", "study", "still", "learn", "should", "America", "world"
        ];
        
        // Test state
        this.currentText = '';
        this.currentPosition = 0;
        this.testDuration = 15;
        this.startTime = null;
        this.isTestActive = false;
        this.timerInterval = null;
        this.totalCharacters = 0;
        this.correctCharacters = 0;
        this.errorCount = 0;
        this.timeRemaining = 15;
        this.hasStarted = false;
        
        this.init();
    }
    
    init() {
        this.generateText();
        this.bindEvents();
        this.updateDisplay();
        this.showInstructions();
    }
    
    showInstructions() {
        this.textDisplay.innerHTML = '<span class="instruction-text">Click here or start typing to begin the test</span>';
    }
    
    generateText() {
        // Generate random text using common words
        const sentences = [];
        let currentLength = 0;
        const targetLength = 300; // Target character length
        
        while (currentLength < targetLength) {
            const wordsInSentence = Math.floor(Math.random() * 6) + 4; // 4-9 words per sentence
            const sentence = [];
            
            for (let i = 0; i < wordsInSentence; i++) {
                const randomWord = this.commonWords[Math.floor(Math.random() * this.commonWords.length)];
                sentence.push(randomWord);
            }
            
            let sentenceText = sentence.join(' ');
            if (sentences.length > 0) {
                sentenceText = ' ' + sentenceText;
            }
            sentenceText += '.';
            
            sentences.push(sentenceText);
            currentLength += sentenceText.length;
        }
        
        this.currentText = sentences.join('').trim();
        console.log('Generated text:', this.currentText); // Debug log
    }
    
    displayText() {
        this.textDisplay.innerHTML = '';
        
        for (let i = 0; i < this.currentText.length; i++) {
            const span = document.createElement('span');
            span.classList.add('char');
            span.textContent = this.currentText[i];
            
            if (i === 0) {
                span.classList.add('current');
            }
            
            this.textDisplay.appendChild(span);
        }
    }
    
    bindEvents() {
        // Duration selector
        this.durationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (!this.isTestActive) {
                    this.selectDuration(parseInt(e.target.dataset.duration));
                }
            });
        });
        
        // Typing input
        this.typingInput.addEventListener('input', (e) => {
            this.handleInput(e);
        });
        
        this.typingInput.addEventListener('focus', () => {
            if (!this.hasStarted) {
                this.displayText();
                this.hasStarted = true;
            }
        });
        
        // Click on text display to focus input
        this.textDisplay.addEventListener('click', () => {
            this.typingInput.focus();
            if (!this.hasStarted) {
                this.displayText();
                this.hasStarted = true;
            }
        });
        
        // Control buttons
        this.restartBtn.addEventListener('click', () => {
            this.restartTest();
        });
        
        this.newTextBtn.addEventListener('click', () => {
            this.newTest();
        });
        
        this.tryAgainBtn.addEventListener('click', () => {
            this.closeModal();
            this.restartTest();
        });
        
        this.newTestBtn.addEventListener('click', () => {
            this.closeModal();
            this.newTest();
        });
        
        // Modal overlay close
        this.resultsModal.querySelector('.modal__overlay').addEventListener('click', () => {
            this.closeModal();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && !this.resultsModal.classList.contains('hidden')) {
                e.preventDefault();
                this.closeModal();
                this.restartTest();
            } else if (e.key === 'Tab') {
                e.preventDefault();
                this.restartTest();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                if (!this.resultsModal.classList.contains('hidden')) {
                    this.closeModal();
                } else {
                    this.resetTest();
                }
            }
        });
    }
    
    selectDuration(duration) {
        this.testDuration = duration;
        this.timeRemaining = duration;
        
        // Update button states
        this.durationBtns.forEach(btn => {
            btn.classList.remove('active');
            if (parseInt(btn.dataset.duration) === duration) {
                btn.classList.add('active');
            }
        });
        
        this.updateDisplay();
    }
    
    startTest() {
        if (this.isTestActive) return;
        
        this.isTestActive = true;
        this.startTime = Date.now();
        this.timeRemaining = this.testDuration;
        
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            
            if (this.timeRemaining <= 0) {
                this.endTest();
            }
        }, 1000);
    }
    
    handleInput(e) {
        const inputValue = e.target.value;
        
        // Start test on first character
        if (!this.isTestActive && inputValue.length > 0) {
            this.startTest();
        }
        
        // Don't allow input beyond text length
        if (inputValue.length > this.currentText.length) {
            e.target.value = inputValue.substring(0, this.currentText.length);
            return;
        }
        
        this.currentPosition = inputValue.length;
        this.calculateStats(inputValue);
        this.updateCharacterDisplay(inputValue);
        this.updateStats();
        
        // Check if test is complete
        if (this.currentPosition >= this.currentText.length) {
            this.endTest();
        }
    }
    
    calculateStats(inputValue) {
        this.totalCharacters = inputValue.length;
        this.correctCharacters = 0;
        this.errorCount = 0;
        
        for (let i = 0; i < inputValue.length; i++) {
            if (inputValue[i] === this.currentText[i]) {
                this.correctCharacters++;
            } else {
                this.errorCount++;
            }
        }
    }
    
    updateCharacterDisplay(inputValue) {
        const chars = this.textDisplay.querySelectorAll('.char');
        
        chars.forEach((char, index) => {
            char.classList.remove('correct', 'incorrect', 'current');
            
            if (index < inputValue.length) {
                if (inputValue[index] === this.currentText[index]) {
                    char.classList.add('correct');
                } else {
                    char.classList.add('incorrect');
                }
            } else if (index === inputValue.length) {
                char.classList.add('current');
            }
        });
    }
    
    updateStats() {
        if (!this.startTime || this.totalCharacters === 0) {
            return;
        }
        
        const timeElapsed = (Date.now() - this.startTime) / 1000 / 60; // in minutes
        const wpm = timeElapsed > 0 ? Math.round((this.correctCharacters / 5) / timeElapsed) : 0;
        const cpm = timeElapsed > 0 ? Math.round(this.correctCharacters / timeElapsed) : 0;
        const accuracy = Math.round((this.correctCharacters / this.totalCharacters) * 100);
        
        this.wpmElement.textContent = Math.max(0, wpm);
        this.cpmElement.textContent = Math.max(0, cpm);
        this.accuracyElement.textContent = accuracy + '%';
        this.errorsElement.textContent = this.errorCount;
    }
    
    updateDisplay() {
        this.timerElement.textContent = this.timeRemaining;
        
        // Update progress bar
        const progress = this.isTestActive ? 
            ((this.testDuration - this.timeRemaining) / this.testDuration) * 100 : 0;
        this.progressBar.style.width = progress + '%';
    }
    
    endTest() {
        this.isTestActive = false;
        clearInterval(this.timerInterval);
        this.typingInput.disabled = true;
        
        // Calculate final stats
        const timeElapsed = (Date.now() - this.startTime) / 1000 / 60; // in minutes
        const finalWpm = timeElapsed > 0 ? Math.round((this.correctCharacters / 5) / timeElapsed) : 0;
        const finalCpm = timeElapsed > 0 ? Math.round(this.correctCharacters / timeElapsed) : 0;
        const finalAccuracy = this.totalCharacters > 0 ? Math.round((this.correctCharacters / this.totalCharacters) * 100) : 100;
        
        this.showResults({
            wpm: Math.max(0, finalWpm),
            cpm: Math.max(0, finalCpm),
            accuracy: finalAccuracy,
            errors: this.errorCount,
            correct: this.correctCharacters,
            total: this.totalCharacters
        });
    }
    
    showResults(stats) {
        document.getElementById('finalWpm').textContent = stats.wpm;
        document.getElementById('finalCpm').textContent = stats.cpm;
        document.getElementById('finalAccuracy').textContent = stats.accuracy + '%';
        document.getElementById('finalErrors').textContent = stats.errors;
        document.getElementById('finalCorrect').textContent = stats.correct;
        document.getElementById('finalTotal').textContent = stats.total;
        
        this.resultsModal.classList.remove('hidden');
    }
    
    closeModal() {
        this.resultsModal.classList.add('hidden');
    }
    
    restartTest() {
        this.resetTest();
        this.displayText();
        this.typingInput.focus();
    }
    
    newTest() {
        this.resetTest();
        this.generateText();
        this.displayText();
        this.typingInput.focus();
    }
    
    resetTest() {
        // Clear any existing intervals
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Reset all state
        this.isTestActive = false;
        this.hasStarted = false;
        this.startTime = null;
        this.currentPosition = 0;
        this.totalCharacters = 0;
        this.correctCharacters = 0;
        this.errorCount = 0;
        this.timeRemaining = this.testDuration;
        
        // Reset UI elements
        this.typingInput.value = '';
        this.typingInput.disabled = false;
        
        // Reset stats display
        this.wpmElement.textContent = '0';
        this.cpmElement.textContent = '0';
        this.accuracyElement.textContent = '100%';
        this.errorsElement.textContent = '0';
        this.progressBar.style.width = '0%';
        
        this.updateDisplay();
        this.showInstructions();
    }
}

// Initialize the typing test when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TypingTest();
});