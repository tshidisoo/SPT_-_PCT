// Quiz data and functionality
class ListeningQuiz {
    constructor() {
        this.currentAudio = null;
        this.isPlaying = false;
        this.currentPosition = 0;
        this.dialogueText = '';
        this.speechRate = 0.9;
        this.speechPitch = 1.0;
        
        // Correct answers
        this.correctAnswers = {
            q1: 'b', // She is drawing a picture of her cat
            q2: 'b', // Every week
            q3: 'c', // She is writing a story
            q4: 'b', // She usually paints or draws
            q5: 'a', // It is raining
            q6: 'b', // They play soccer
            q7: 'b', // Present Continuous
            q8: 'a'  // Simple Present
        };
        
        // Answer explanations
        this.explanations = {
            q1: 'Present Continuous: "I am drawing" shows an action happening right now.',
            q2: 'Simple Present: "every week" indicates a regular habit.',
            q3: 'Present Continuous: "She is writing" shows an action happening at this moment.',
            q4: 'Simple Present: "usually" indicates a regular habit or routine.',
            q5: 'Present Continuous: "It is raining now" shows weather happening at this moment.',
            q6: 'Simple Present: "Usually, they play soccer during lunch" describes a regular habit.',
            q7: 'Present Continuous uses "am/is/are + verb-ing" for actions happening now.',
            q8: 'Simple Present uses the base form of the verb for habits and regular actions.'
        };
        
        this.init();
    }
    
    init() {
        this.setupDialogueText();
        this.setupEventListeners();
        this.setupAudioSupport();
    }
    
    setupDialogueText() {
        // Extract dialogue text for text-to-speech
        const dialogueElements = document.querySelectorAll('.character');
        this.dialogueText = Array.from(dialogueElements).map(el => {
            const text = el.textContent.trim();
            // Add pauses for natural speech
            return text.replace(/Ms\. Garcia:/g, 'Ms. Garcia says:')
                      .replace(/Emma:/g, 'Emma says:')
                      .replace(/\./g, '. ') // Add space after periods
                      .replace(/\!/g, '! ') // Add space after exclamations
                      .replace(/\?/g, '? '); // Add space after questions
        }).join(' ... '); // Add longer pauses between exchanges
    }
    
    setupEventListeners() {
        // Audio controls
        document.getElementById('playBtn').addEventListener('click', () => this.playDialogue());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseDialogue());
        document.getElementById('replayBtn').addEventListener('click', () => this.replayDialogue());
        
        // Quiz form
        document.getElementById('quizForm').addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Retry button
        document.getElementById('retryBtn').addEventListener('click', () => this.resetQuiz());
        
        // Add visual feedback for radio button selection
        const radioButtons = document.querySelectorAll('input[type="radio"]');
        radioButtons.forEach(radio => {
            radio.addEventListener('change', this.handleRadioChange);
        });
    }
    
    setupAudioSupport() {
        // Check if speech synthesis is supported
        if ('speechSynthesis' in window) {
            this.speechSupported = true;
            // Wait for voices to load
            if (speechSynthesis.getVoices().length === 0) {
                speechSynthesis.addEventListener('voiceschanged', () => {
                    this.setupVoices();
                });
            } else {
                this.setupVoices();
            }
        } else {
            this.speechSupported = false;
            this.showAudioNotSupported();
        }
    }
    
    setupVoices() {
        const voices = speechSynthesis.getVoices();
        // Prefer female English voices for natural dialogue
        this.selectedVoice = voices.find(voice => 
            voice.lang.startsWith('en') && voice.name.toLowerCase().includes('female')
        ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];
    }
    
    playDialogue() {
        if (!this.speechSupported) {
            this.showAudioNotSupported();
            return;
        }
        
        if (this.isPlaying) {
            return;
        }
        
        // Cancel any existing speech
        speechSynthesis.cancel();
        
        // Create new speech utterance
        this.currentAudio = new SpeechSynthesisUtterance(this.dialogueText);
        this.currentAudio.voice = this.selectedVoice;
        this.currentAudio.rate = this.speechRate;
        this.currentAudio.pitch = this.speechPitch;
        this.currentAudio.volume = 0.8;
        
        // Event listeners
        this.currentAudio.onstart = () => {
            this.isPlaying = true;
            this.updatePlayButton('playing');
            this.highlightCurrentSpeaker();
        };
        
        this.currentAudio.onend = () => {
            this.isPlaying = false;
            this.updatePlayButton('stopped');
            this.removeHighlights();
        };
        
        this.currentAudio.onerror = () => {
            this.isPlaying = false;
            this.updatePlayButton('stopped');
            this.showAudioError();
        };
        
        // Start speaking
        speechSynthesis.speak(this.currentAudio);
    }
    
    pauseDialogue() {
        if (this.isPlaying) {
            speechSynthesis.cancel();
            this.isPlaying = false;
            this.updatePlayButton('stopped');
            this.removeHighlights();
        }
    }
    
    replayDialogue() {
        this.pauseDialogue();
        setTimeout(() => this.playDialogue(), 100);
    }
    
    updatePlayButton(state) {
        const playBtn = document.getElementById('playBtn');
        if (state === 'playing') {
            playBtn.innerHTML = '🔊 Playing...';
            playBtn.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
        } else {
            playBtn.innerHTML = '▶️ Play Dialogue';
            playBtn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }
    }
    
    highlightCurrentSpeaker() {
        // Add visual feedback during playback
        const characters = document.querySelectorAll('.character');
        let index = 0;
        
        const highlightInterval = setInterval(() => {
            if (!this.isPlaying || index >= characters.length) {
                clearInterval(highlightInterval);
                this.removeHighlights();
                return;
            }
            
            // Remove previous highlight
            characters.forEach(char => char.style.background = '');
            
            // Highlight current character
            if (characters[index]) {
                characters[index].style.background = 'rgba(102, 126, 234, 0.2)';
                characters[index].style.transition = 'background-color 0.5s ease';
            }
            
            index++;
        }, 3000); // Change highlight every 3 seconds
    }
    
    removeHighlights() {
        const characters = document.querySelectorAll('.character');
        characters.forEach(char => {
            char.style.background = '';
        });
    }
    
    handleRadioChange(event) {
        // Add visual feedback when radio button is selected
        const questionDiv = event.target.closest('.question');
        const labels = questionDiv.querySelectorAll('label');
        
        labels.forEach(label => {
            label.style.background = '';
            label.style.border = '';
        });
        
        const selectedLabel = event.target.closest('label');
        selectedLabel.style.background = 'rgba(102, 126, 234, 0.2)';
        selectedLabel.style.border = '1px solid #667eea';
    }
    
    handleSubmit(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const answers = {};
        
        // Collect answers
        for (let [key, value] of formData.entries()) {
            answers[key] = value;
        }
        
        // Check if all questions are answered
        const totalQuestions = Object.keys(this.correctAnswers).length;
        if (Object.keys(answers).length < totalQuestions) {
            this.showIncompleteWarning();
            return;
        }
        
        // Calculate score and show results
        this.calculateAndShowResults(answers);
    }
    
    calculateAndShowResults(answers) {
        let correct = 0;
        const totalQuestions = Object.keys(this.correctAnswers).length;
        const questionResults = {};
        
        // Check each answer
        Object.keys(this.correctAnswers).forEach(questionKey => {
            const isCorrect = answers[questionKey] === this.correctAnswers[questionKey];
            if (isCorrect) correct++;
            questionResults[questionKey] = {
                correct: isCorrect,
                userAnswer: answers[questionKey],
                correctAnswer: this.correctAnswers[questionKey],
                explanation: this.explanations[questionKey]
            };
        });
        
        const percentage = Math.round((correct / totalQuestions) * 100);
        
        // Show visual feedback on questions
        this.showQuestionFeedback(questionResults);
        
        // Display results
        this.displayResults(correct, totalQuestions, percentage, questionResults);
    }
    
    showQuestionFeedback(questionResults) {
        Object.keys(questionResults).forEach(questionKey => {
            const questionDiv = document.querySelector(`input[name="${questionKey}"]`).closest('.question');
            const result = questionResults[questionKey];
            
            // Add visual feedback class
            questionDiv.classList.add(result.correct ? 'correct' : 'incorrect');
            
            // Add explanation
            let feedbackDiv = questionDiv.querySelector('.answer-feedback');
            if (feedbackDiv) {
                feedbackDiv.remove();
            }
            
            feedbackDiv = document.createElement('div');
            feedbackDiv.className = `answer-feedback ${result.correct ? 'correct' : 'incorrect'}`;
            feedbackDiv.innerHTML = `
                <strong>${result.correct ? '✓ Correct!' : '✗ Incorrect'}</strong><br>
                ${result.explanation}
                ${!result.correct ? `<br><em>Correct answer: ${this.getAnswerText(questionKey, result.correctAnswer)}</em>` : ''}
            `;
            
            questionDiv.appendChild(feedbackDiv);
        });
    }
    
    getAnswerText(questionKey, answerValue) {
        const questionDiv = document.querySelector(`input[name="${questionKey}"][value="${answerValue}"]`).closest('.question');
        const label = questionDiv.querySelector(`input[value="${answerValue}"]`).closest('label');
        return label.textContent.trim();
    }
    
    displayResults(correct, total, percentage, questionResults) {
        const resultsSection = document.getElementById('results');
        const scoreDisplay = document.getElementById('scoreDisplay');
        const feedback = document.getElementById('feedback');
        
        // Show results section
        resultsSection.style.display = 'block';
        resultsSection.classList.add('show');
        
        // Display score
        scoreDisplay.innerHTML = `${correct}/${total} (${percentage}%)`;
        
        // Add score styling
        scoreDisplay.className = '';
        if (percentage >= 80) {
            scoreDisplay.classList.add('score-excellent');
        } else if (percentage >= 60) {
            scoreDisplay.classList.add('score-good');
        } else {
            scoreDisplay.classList.add('score-needs-improvement');
        }
        
        // Generate feedback
        let feedbackText = this.generateFeedback(percentage, correct, total);
        
        // Add detailed breakdown
        feedbackText += '<div style="margin-top: 20px;"><strong>Breakdown by Topic:</strong><ul style="text-align: left; margin-top: 10px;">';
        
        let presentContinuousCorrect = 0;
        let presentContinuousTotal = 0;
        let simplePresentCorrect = 0;
        let simplePresentTotal = 0;
        let comprehensionCorrect = 0;
        let comprehensionTotal = 0;
        
        Object.keys(questionResults).forEach(key => {
            const result = questionResults[key];
            if (key === 'q7' || key === 'q8') {
                // Grammar identification questions
                if (key === 'q7') {
                    presentContinuousTotal++;
                    if (result.correct) presentContinuousCorrect++;
                } else {
                    simplePresentTotal++;
                    if (result.correct) simplePresentCorrect++;
                }
            } else {
                // Comprehension questions
                comprehensionTotal++;
                if (result.correct) comprehensionCorrect++;
            }
        });
        
        feedbackText += `<li>Listening Comprehension: ${comprehensionCorrect}/${comprehensionTotal}</li>`;
        feedbackText += `<li>Present Continuous Recognition: ${presentContinuousCorrect}/${presentContinuousTotal}</li>`;
        feedbackText += `<li>Simple Present Recognition: ${simplePresentCorrect}/${simplePresentTotal}</li>`;
        feedbackText += '</ul></div>';
        
        feedback.innerHTML = feedbackText;
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
        
        // Disable form
        this.disableForm();
    }
    
    generateFeedback(percentage, correct, total) {
        if (percentage === 100) {
            return `🎉 <strong>Perfect Score!</strong> Excellent work! You have a great understanding of present tenses and listening comprehension.`;
        } else if (percentage >= 80) {
            return `🌟 <strong>Great Job!</strong> You scored ${correct} out of ${total}. You have a strong grasp of present tenses. Review the questions you missed for even better results.`;
        } else if (percentage >= 60) {
            return `👍 <strong>Good Work!</strong> You scored ${correct} out of ${total}. You're on the right track! Focus on the difference between present continuous (happening now) and simple present (habits/facts).`;
        } else {
            return `📚 <strong>Keep Practicing!</strong> You scored ${correct} out of ${total}. Don't worry - learning takes time! Review the grammar reference below and try listening to the dialogue again.`;
        }
    }
    
    disableForm() {
        const form = document.getElementById('quizForm');
        const inputs = form.querySelectorAll('input, button');
        inputs.forEach(input => {
            input.disabled = true;
        });
    }
    
    resetQuiz() {
        // Hide results
        document.getElementById('results').style.display = 'none';
        
        // Reset form
        document.getElementById('quizForm').reset();
        
        // Re-enable form
        const form = document.getElementById('quizForm');
        const inputs = form.querySelectorAll('input, button');
        inputs.forEach(input => {
            input.disabled = false;
        });
        
        // Remove visual feedback
        const questions = document.querySelectorAll('.question');
        questions.forEach(question => {
            question.classList.remove('correct', 'incorrect');
            const feedback = question.querySelector('.answer-feedback');
            if (feedback) {
                feedback.remove();
            }
        });
        
        // Remove label styling
        const labels = document.querySelectorAll('.question label');
        labels.forEach(label => {
            label.style.background = '';
            label.style.border = '';
        });
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    showIncompleteWarning() {
        const existingWarning = document.querySelector('.warning-message');
        if (existingWarning) {
            existingWarning.remove();
        }
        
        const warning = document.createElement('div');
        warning.className = 'warning-message';
        warning.style.cssText = `
            background: rgba(229, 62, 62, 0.1);
            color: #e53e3e;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            text-align: center;
            font-weight: 500;
            border: 1px solid #e53e3e;
            animation: shake 0.5s ease-in-out;
        `;
        warning.innerHTML = '⚠️ Please answer all questions before submitting the quiz.';
        
        const submitBtn = document.querySelector('.submit-btn');
        submitBtn.parentNode.insertBefore(warning, submitBtn);
        
        // Remove warning after 3 seconds
        setTimeout(() => {
            warning.remove();
        }, 3000);
        
        // Add shake animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    showAudioNotSupported() {
        const audioControls = document.querySelector('.audio-controls');
        audioControls.innerHTML = `
            <div style="text-align: center; padding: 20px; background: rgba(229, 62, 62, 0.1); border-radius: 8px; color: #e53e3e;">
                <strong>🔊 Audio Not Supported</strong><br>
                Your browser doesn't support text-to-speech. Please read the dialogue above and then proceed with the quiz.
            </div>
        `;
    }
    
    showAudioError() {
        const audioControls = document.querySelector('.audio-controls');
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            text-align: center; 
            padding: 15px; 
            background: rgba(229, 62, 62, 0.1); 
            border-radius: 8px; 
            color: #e53e3e; 
            margin-top: 10px;
        `;
        errorDiv.innerHTML = '❌ Audio playback error. Please read the dialogue and continue with the quiz.';
        audioControls.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}

// Initialize the quiz when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ListeningQuiz();
});

// Additional utility functions
function highlightGrammarPoints() {
    const dialogueBox = document.querySelector('.dialogue-box');
    let content = dialogueBox.innerHTML;
    
    // Highlight present continuous patterns
    content = content.replace(/(am|is|are)\s+(\w+ing)/g, 
        '<span style="background: rgba(102, 126, 234, 0.3); padding: 2px 4px; border-radius: 3px;">$1 $2</span>');
    
    // Highlight time indicators for simple present
    content = content.replace(/(every\s+\w+|usually|always|during\s+\w+)/gi, 
        '<span style="background: rgba(118, 75, 162, 0.3); padding: 2px 4px; border-radius: 3px;">$1</span>');
    
    dialogueBox.innerHTML = content;
}

// Add grammar highlighting on page load
document.addEventListener('DOMContentLoaded', () => {
    // Add a button to toggle grammar highlighting
    const audioSection = document.querySelector('.audio-section');
    const highlightBtn = document.createElement('button');
    highlightBtn.className = 'control-btn';
    highlightBtn.innerHTML = '🔍 Highlight Grammar';
    highlightBtn.style.marginTop = '10px';
    
    let isHighlighted = false;
    highlightBtn.addEventListener('click', () => {
        if (!isHighlighted) {
            highlightGrammarPoints();
            highlightBtn.innerHTML = '🔍 Remove Highlights';
            isHighlighted = true;
        } else {
            location.reload(); // Simple way to remove highlights
        }
    });
    
    audioSection.appendChild(highlightBtn);
});