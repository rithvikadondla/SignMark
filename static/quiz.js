
/* ==========================================
   SIGNMARK. — ASL QUIZ CONTROLLER
   ========================================== */

(() => {
    "use strict";

    const questionBank = [
    
        // 🌱 BEGINNER LEVEL
    
        {
            level: "Beginner",
            question: "What does ASL stand for?",
            options: ["American Sign Language", "Advanced Speaking Language", "Active Sign Learning", "Australian Symbol Language"],
            answer: 0,
            explanation: "ASL means American Sign Language! 🤟"
        },
        {
            level: "Beginner",
            question: "How many letters are in the English alphabet?",
            options: ["24", "25", "26", "28"],
            answer: 2,
            explanation: "There are 26 letters in the English alphabet! 🔤"
        },
        {
            level: "Beginner",
            question: "Which letters involve movement in ASL?",
            options: ["A and B", "J and Z", "C and D", "E and F"],
            answer: 1,
            explanation: "J and Z involve movement! ✨"
        },
        {
            level: "Beginner",
            question: "What is fingerspelling used for?",
            options: ["Dancing", "Spelling words and names", "Drawing", "Counting money"],
            answer: 1,
            explanation: "Fingerspelling can be used to spell names and words! 💡"
        },
        {
            level: "Beginner",
            question: "Is ASL universal?",
            options: ["Yes", "No, sign languages differ", "Only in Asia", "Only in America"],
            answer: 1,
            explanation: "Sign languages differ across countries and communities! 🌍"
        },
        {
            level: "Beginner",
            question: "How many hands are generally used for the ASL alphabet?",
            options: ["One", "Three", "Four", "Always two"],
            answer: 0,
            explanation: "The ASL fingerspelling alphabet is generally one-handed! ✋"
        },
        {
            level: "Beginner",
            question: "What is sign language?",
            options: ["A secret code", "A visual language", "A written language only", "A dance"],
            answer: 1,
            explanation: "Sign languages are visual languages using hands, facial expressions and body movements! 👀"
        },
        {
            level: "Beginner",
            question: "Which is important while communicating in ASL?",
            options: ["Looking away", "Visual attention", "Closing your eyes", "Speaking loudly only"],
            answer: 1,
            explanation: "Visual attention is important during signed communication! 😊"
        },
    
        // 🌟 INTERMEDIATE LEVEL
    
        {
            level: "Intermediate",
            question: "What is handshape?",
            options: ["Hand size", "The shape of the hand and fingers", "Hand colour", "Hand temperature"],
            answer: 1,
            explanation: "Handshape describes the configuration of fingers and hand! ✋"
        },
        {
            level: "Intermediate",
            question: "What does palm orientation describe?",
            options: ["Palm direction", "Finger length", "Hand size", "Arm strength"],
            answer: 0,
            explanation: "Palm orientation describes which direction your palm faces! 👋"
        },
        {
            level: "Intermediate",
            question: "Which can affect the meaning of a sign?",
            options: ["Handshape", "Movement", "Location", "All of these"],
            answer: 3,
            explanation: "Handshape, location, movement and orientation all matter! 🎯"
        },
        {
            level: "Intermediate",
            question: "What are non-manual signals?",
            options: ["Facial expressions and body signals", "Shoes", "Written letters", "Sounds only"],
            answer: 0,
            explanation: "Facial expressions and body movements can communicate meaning and grammar! 😊"
        },
        {
            level: "Intermediate",
            question: "Why is facial expression important in ASL?",
            options: ["It is decoration", "It can express grammar and emotions", "It is never used", "It replaces the alphabet"],
            answer: 1,
            explanation: "Facial expressions can convey grammatical information and emotions! 💕"
        },
        {
            level: "Intermediate",
            question: "What is sign location?",
            options: ["Where a sign is formed", "The sign's colour", "A sign's spelling", "A person's height"],
            answer: 0,
            explanation: "Location refers to where the sign is made around the body or signing space! 📍"
        },
        {
            level: "Intermediate",
            question: "What is the purpose of movement in signing?",
            options: ["It has no meaning", "It can be part of a sign's meaning", "It is only exercise", "It replaces facial expression"],
            answer: 1,
            explanation: "Movement is an important linguistic feature of many signs! 🤟"
        },
        {
            level: "Intermediate",
            question: "Can changing hand orientation change a sign?",
            options: ["Yes", "No, never", "Only in written English", "Only while dancing"],
            answer: 0,
            explanation: "Hand orientation can distinguish signs! 🌟"
        },
    
        // 🔥 ADVANCED LEVEL
    
        {
            level: "Advanced",
            question: "Does ASL follow English grammar exactly?",
            options: ["Yes", "No, ASL has its own grammar", "ASL has no grammar", "Only sometimes"],
            answer: 1,
            explanation: "ASL has its own linguistic grammar and structure! 🧠"
        },
        {
            level: "Advanced",
            question: "What is role shifting?",
            options: ["Changing clothes", "Representing different people or viewpoints", "Changing alphabet", "Repeating a sign"],
            answer: 1,
            explanation: "Role shifting can represent different characters or perspectives! 🎭"
        },
        {
            level: "Advanced",
            question: "What is topic-comment structure?",
            options: ["A random movement", "Organizing a topic and then information about it", "A handshape", "A sign's colour"],
            answer: 1,
            explanation: "Topic-comment structure presents a topic followed by information about it! 💬"
        },
        {
            level: "Advanced",
            question: "Why is context important in ASL?",
            options: ["It removes meaning", "It helps understand intended meaning", "It changes signs into English", "It is not important"],
            answer: 1,
            explanation: "Context helps us interpret signs and communication correctly! 🌍"
        },
        {
            level: "Advanced",
            question: "What can eyebrows communicate in ASL?",
            options: ["Nothing", "Grammatical information", "Alphabet letters", "Hand size"],
            answer: 1,
            explanation: "Eyebrow movements can mark grammatical features, including some question types! 👀"
        },
        {
            level: "Advanced",
            question: "What is a classifier in ASL?",
            options: ["A type of shoe", "A linguistic handshape used in certain constructions", "An English letter", "A spelling mistake"],
            answer: 1,
            explanation: "Classifiers are handshapes used in particular linguistic constructions to represent things or describe spatial information! ✨"
        },
        {
            level: "Advanced",
            question: "Why is ASL considered a natural language?",
            options: ["It has no rules", "It developed naturally within communities", "It is only a game", "It was made only for quizzes"],
            answer: 1,
            explanation: "ASL developed naturally within Deaf communities and has its own linguistic structure! 💖"
        },
    
        // 🎉 FUN & TRICKY QUESTIONS
    
        {
            level: "Beginner",
            question: "Can sign languages be understood without learning them?",
            options: ["Always", "Not always, they need learning", "Only at night", "Only by children"],
            answer: 1,
            explanation: "Sign languages are real languages and need to be learned! 💡"
        },
        {
            level: "Beginner",
            question: "Which is important when watching someone sign?",
            options: ["Looking at their face and hands", "Looking at the floor", "Closing your eyes", "Looking away"],
            answer: 0,
            explanation: "Visual attention helps you understand signed communication! 👀"
        },
        {
            level: "Beginner",
            question: "True or False: ASL is just English words made with hands.",
            options: ["True", "False", "Sometimes", "Only for names"],
            answer: 1,
            explanation: "ASL has its own grammar and structure, not just English translated word-for-word! 🧠"
        },
        {
            level: "Intermediate",
            question: "What happens if a sign's movement changes?",
            options: ["It may change its meaning", "Nothing ever", "It becomes a letter", "It disappears"],
            answer: 0,
            explanation: "Movement can be an important part of a sign's meaning! 🤟"
        },
        {
            level: "Intermediate",
            question: "Which is NOT one of the main sign parameters?",
            options: ["Handshape", "Location", "Movement", "Shoesize"],
            answer: 3,
            explanation: "Shoe size is not a sign parameter! 😄"
        },
        {
            level: "Intermediate",
            question: "Why should you avoid distracting someone while they sign?",
            options: ["They cannot see", "Visual attention is important", "Signs disappear", "ASL stops working"],
            answer: 1,
            explanation: "Signed communication relies heavily on visual attention! 💕"
        },
        {
            level: "Advanced",
            question: "Can facial grammar change the meaning of a sentence?",
            options: ["Yes", "No", "Only in English", "Never"],
            answer: 0,
            explanation: "Non-manual grammatical signals can affect meaning in ASL! 🌟"
        },
        {
            level: "Advanced",
            question: "What is the best way to learn a sign?",
            options: ["Guess forever", "Watch, practice and get feedback", "Never practice", "Only read its name"],
            answer: 1,
            explanation: "Watching, practicing and getting feedback help build signing skills! 🎯"
        },
        {
            level: "Advanced",
            question: "Why can context help when understanding a sign?",
            options: ["It gives clues about meaning", "It hides the sign", "It removes grammar", "It makes all signs identical"],
            answer: 0,
            explanation: "Context gives clues that help interpret meaning! 🌍"
        },
        {
            level: "Beginner",
            question: "What should you do when you don't understand a sign?",
            options: ["Give up immediately", "Ask politely for repetition or clarification", "Look away", "Guess and leave"],
            answer: 1,
            explanation: "Asking politely for clarification is a good communication strategy! 💗"
        },
    
        // 🎮 FUN CHALLENGES & SITUATION QUESTIONS
    
        {
            level: "Beginner",
            question: "Challenge: If someone fingerspells a name, what should you do?",
            options: ["Watch carefully", "Look away", "Start talking loudly", "Ignore it"],
            answer: 0,
            explanation: "Watch carefully to follow the letters being signed! 👀"
        },
        {
            level: "Beginner",
            question: "Fun Quiz: Which one is a sign language?",
            options: ["ASL", "HTML", "Wi-Fi", "Bluetooth"],
            answer: 0,
            explanation: "ASL stands for American Sign Language! 🤟"
        },
        {
            level: "Beginner",
            question: "True or False: Sign languages use facial expressions too.",
            options: ["False", "True", "Only sometimes when laughing", "Never"],
            answer: 1,
            explanation: "Facial expressions are an important part of sign languages! 😊"
        },
        {
            level: "Intermediate",
            question: "Challenge: You missed a sign during a conversation. What is best?",
            options: ["Pretend you understood", "Politely ask them to repeat", "Walk away", "Change the subject"],
            answer: 1,
            explanation: "Politely asking for repetition helps communication! 💬"
        },
        {
            level: "Intermediate",
            question: "Which feature makes sign languages visual?",
            options: ["Hand movements and facial expressions", "Sounds only", "Written paragraphs", "Music"],
            answer: 0,
            explanation: "Sign languages use visual features like hand movements, facial expressions and body signals! 👋"
        },
        {
            level: "Intermediate",
            question: "Tricky Question: Are all signs just hand movements?",
            options: ["Yes, only hands matter", "No, facial expressions and body movements may matter too", "Only fingers matter", "Signs have no meaning"],
            answer: 1,
            explanation: "Signing can involve hands, face, body and space! 🧠"
        },
        {
            level: "Intermediate",
            question: "What should you focus on when learning a new sign?",
            options: ["Handshape, location and movement", "Only the sign's name", "The background colour", "Your shoes"],
            answer: 0,
            explanation: "Handshape, location and movement are useful features to observe! 🎯"
        },
        {
            level: "Advanced",
            question: "Situation: A signer's eyebrows change while signing. Should you ignore it?",
            options: ["Yes, always", "No, it may carry grammatical information", "It is only decoration", "It means they are confused"],
            answer: 1,
            explanation: "Eyebrow movements can convey grammatical information in ASL! 👀"
        },
        {
            level: "Advanced",
            question: "Tricky Question: Can two sign languages have different grammar?",
            options: ["No, all sign languages are identical", "Yes, different sign languages have their own structures", "Only alphabet signs differ", "They have no grammar"],
            answer: 1,
            explanation: "Different sign languages have their own linguistic structures! 🌍"
        },
        {
            level: "Advanced",
            question: "Challenge: Why should ASL learners practice with real signers?",
            options: ["To improve understanding and receive feedback", "To avoid learning", "Because books are forbidden", "To memorize random movements"],
            answer: 0,
            explanation: "Practicing with fluent signers can improve understanding and give helpful feedback! 💖"
        },
    
        // 🖼️ IMAGE GUESSING QUESTIONS
    
        {
            level: "Beginner",
            question: "Guess the ASL letter shown in the image!",
            image: "/static/signs/A.jpg",
            options: ["A", "B", "C", "D"],
            answer: 0,
            explanation: "This is the ASL letter A! 🤟"
        },
        {
            level: "Beginner",
            question: "Which letter does this hand sign represent?",
            image: "/static/signs/B.jpg",
            options: ["D", "B", "F", "L"],
            answer: 1,
            explanation: "This is the ASL letter B! ✋"
        },
        {
            level: "Beginner",
            question: "Can you identify this ASL hand sign?",
            image: "/static/signs/C.jpg",
            options: ["C", "O", "S", "A"],
            answer: 0,
            explanation: "This is the ASL letter C! 👀"
        },
        {
            level: "Beginner",
            question: "Guess the letter from the hand shape!",
            image: "/static/signs/D.jpg",
            options: ["P", "D", "V", "U"],
            answer: 1,
            explanation: "This is the ASL letter D! 🎉"
        },
        {
            level: "Beginner",
            question: "Which alphabet is shown here?",
            image: "/static/signs/F.jpg",
            options: ["G", "E", "F", "O"],
            answer: 2,
            explanation: "This is the ASL letter F! 💖"
        },
        {
            level: "Beginner",
            question: "Identify the sign shown in the picture!",
            image: "/static/signs/L.jpg",
            options: ["L", "T", "A", "Y"],
            answer: 0,
            explanation: "This is the ASL letter L! 🤟"
        },
        {
            level: "Intermediate",
            question: "Which ASL letter is represented by this hand?",
            image: "/static/signs/V.jpg",
            options: ["U", "V", "W", "N"],
            answer: 1,
            explanation: "This is the ASL letter V! ✌️"
        },
        {
            level: "Intermediate",
            question: "Look carefully! Which letter is this?",
            image: "/static/signs/W.jpg",
            options: ["M", "U", "W", "V"],
            answer: 2,
            explanation: "This is the ASL letter W! 🌟"
        },
        {
            level: "Intermediate",
            question: "Guess the ASL alphabet sign!",
            image: "/static/signs/Y.jpg",
            options: ["I", "J", "Y", "X"],
            answer: 2,
            explanation: "This is the ASL letter Y! 🤙"
        },
        {
            level: "Intermediate",
            question: "Challenge! Identify this hand sign.",
            image: "/static/signs/Z.jpg",
            options: ["S", "Z", "N", "X"],
            answer: 1,
            explanation: "This is the ASL letter Z! ✨"
        }
    
    ];


    const $ = id => document.getElementById(id);

    const elements = {
        level: $("levelSelect"),
        score: $("score"),
        question: $("question"),
        description: $("questionDescription"),
        label: $("questionLabel"),
        counter: $("questionCounter"),
        progress: $("progressFill"),
        progressTrack: $("progressTrack"),
        progressPercent: $("progressPercent"),
        imageContainer: $("imageQuestionContainer"),
        image: $("questionImage"),
        options: $("options"),
        feedback: $("feedback"),
        next: $("nextBtn"),
        content: $("quizContent"),
        result: $("quizResult"),
        resultMessage: $("resultMessage"),
        finalScore: $("finalScore"),
        finalAccuracy: $("finalAccuracy"),
        finalAnswered: $("finalAnswered"),
        restart: $("restartBtn"),
        modeNote: $("modeNote")
        ,reviewMissed: $("reviewMissedBtn")
    };


    const progressElements = {
        open: $("progressOpen"), close: $("progressClose"), backdrop: $("progressBackdrop"),
        drawer: $("progressDrawer"), status: $("progressStatus"), total: $("progressTotal"),
        accuracy: $("progressAccuracy"), levels: $("progressLevels"), pie: $("progressPie"),
        correct: $("progressCorrect"), incorrect: $("progressIncorrect"),
        insights: $("progressInsights"), history: $("progressHistory"),
        goalSummary: $("dailyGoalSummary"), goalForm: $("dailyGoalForm"), goalTarget: $("dailyGoalTarget"),
        streak: $("quizStreakSummary"), milestones: $("quizMilestones"), reviewSummary: $("reviewSummary"),
        reviewButton: $("reviewFromDrawer")
    };

    // --------------------------------------
    // GAME STATE
    // --------------------------------------

    const QUESTIONS_PER_SESSION = 10;

    let selectedMode = "Beginner";
    let sessionQuestions = [];
    let questionIndex = 0;
    let score = 0;
    let selectedAnswer = null;
    let questionLocked = false;
    let attemptId = null;
    let answerEventId = null;
    let reviewMode = false;


    function createId() {
        return window.crypto && typeof window.crypto.randomUUID === "function"
            ? window.crypto.randomUUID()
            : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
                const r = Math.random() * 16 | 0;
                return (c === "x" ? r : (r & 3 | 8)).toString(16);
            });
    }

    async function saveCheckedAnswer(question, isCorrect) {
        const level = ["Beginner", "Intermediate", "Advanced"].includes(question.level)
            ? question.level : "Other";
        try {
            const response = await fetch("/api/quiz/progress/answer", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ event_id: answerEventId, attempt_id: attemptId,
                    mode: selectedMode, level, correct: isCorrect,
                    question_key: `q-${questionBank.indexOf(question)}` })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.error?.message || "Could not save progress.");
            renderProgress(result.data.progress);
            progressElements.status.textContent = "Progress saved.";
        } catch (error) {
            progressElements.status.textContent = "Progress could not be saved. Check your connection and try again.";
        }
    }

    function openProgress() {
        progressElements.drawer.classList.add("open");
        progressElements.backdrop.classList.add("open");
        progressElements.drawer.setAttribute("aria-hidden", "false");
        progressElements.open.setAttribute("aria-expanded", "true");
        progressElements.close.focus();
        loadProgress();
    }

    function closeProgress() {
        progressElements.drawer.classList.remove("open");
        progressElements.backdrop.classList.remove("open");
        progressElements.drawer.setAttribute("aria-hidden", "true");
        progressElements.open.setAttribute("aria-expanded", "false");
        progressElements.open.focus();
    }

    async function loadProgress() {
        progressElements.status.textContent = "Loading your progress…";
        try {
            const response = await fetch("/api/quiz/progress");
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.error?.message || "Could not load progress.");
            renderProgress(result.data);
            progressElements.status.textContent = "Your progress is saved to your account.";
        } catch (error) {
            progressElements.status.textContent = "Sign in to view your saved progress.";
        }
    }

    function renderProgress(data) {
        if (!data) return;
        progressElements.total.textContent = data.total_answers;
        progressElements.accuracy.textContent = `${data.accuracy}%`;
        progressElements.correct.textContent = `${data.correct} correct`;
        progressElements.incorrect.textContent = `${data.incorrect} incorrect`;
        const good = data.total_answers ? data.correct / data.total_answers * 100 : 0;
        progressElements.pie.style.setProperty("--good", `${good}%`);
        progressElements.pie.setAttribute("aria-label", `${data.correct} correct and ${data.incorrect} incorrect answers`);

        progressElements.levels.replaceChildren();
        for (const name of ["Beginner", "Intermediate", "Advanced"]) {
            const item = data.levels[name];
            const row = document.createElement("div");
            row.className = "progress-level-row";
            const label = document.createElement("span"); label.textContent = name;
            const track = document.createElement("div"); track.className = "progress-bar-track";
            const fill = document.createElement("div"); fill.className = "progress-bar-fill";
            fill.style.width = `${item.accuracy}%`; track.appendChild(fill);
            const value = document.createElement("span"); value.className = "progress-bar-label";
            value.textContent = item.total ? `${item.accuracy}%` : "—";
            row.append(label, track, value);
            const detail = document.createElement("small");
            detail.textContent = `${item.total} answers · ${item.correct} correct`;
            detail.style.gridColumn = "2 / 4";
            row.appendChild(detail);
            progressElements.levels.appendChild(row);
        }

        progressElements.insights.replaceChildren();
        for (const text of data.insights) {
            const li = document.createElement("li"); li.textContent = text;
            progressElements.insights.appendChild(li);
        }
        progressElements.history.replaceChildren();
        const hasReview = Array.isArray(data.missed_questions) && data.missed_questions.length > 0;
        elements.reviewMissed.hidden = !hasReview;
        progressElements.reviewButton.disabled = !hasReview;
        progressElements.reviewSummary.textContent = hasReview
            ? `${data.missed_questions.length} question${data.missed_questions.length === 1 ? "" : "s"} ready to practise again.`
            : "Missed questions from new checked answers will appear here.";
        const goal = data.daily_goal || { target: 10, completed: 0, remaining: 10, percent: 0 };
        progressElements.goalSummary.textContent = `${goal.completed} of ${goal.target} checked answers today · ${goal.remaining} to go`;
        progressElements.goalTarget.value = goal.target;
        progressElements.streak.textContent = `${data.streak_days || 0} day practice streak`;
        progressElements.milestones.replaceChildren();
        for (const milestone of data.milestones || []) {
            const li = document.createElement("li");
            li.className = milestone.earned ? "earned" : "";
            const title = document.createElement("strong"); title.textContent = `${milestone.earned ? "✓ " : "○ "}${milestone.title}`;
            const desc = document.createElement("span"); desc.textContent = milestone.description;
            li.append(title, desc); progressElements.milestones.appendChild(li);
        }
        if (!data.history.length) {
            const li = document.createElement("li"); li.className = "progress-empty";
            li.textContent = "Your checked answers will appear here.";
            progressElements.history.appendChild(li);
        } else {
            for (const item of data.history) {
                const li = document.createElement("li");
                const info = document.createElement("span");
                const mode = document.createElement("strong"); mode.textContent = item.mode.replaceAll("-", " ");
                const when = document.createElement("span");
                when.textContent = new Date(item.answered_at).toLocaleString();
                info.append(mode, when);
                const score = document.createElement("span");
                score.textContent = `${item.correct}/${item.total} · ${item.accuracy}%`;
                li.append(info, score); progressElements.history.appendChild(li);
            }
        }
    }

    async function startReview() {
        try {
            const response = await fetch("/api/quiz/progress");
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error("Could not load review questions.");
            const keys = new Set((result.data.missed_questions || []).map(item => item.question_key));
            const missed = questionBank.filter((question, index) => keys.has(`q-${index}`));
            if (!missed.length) {
                progressElements.status.textContent = "No saved missed questions to review yet. Check answers in a new quiz first.";
                return;
            }
            reviewMode = true;
            selectedMode = "Review";
            attemptId = createId();
            sessionQuestions = shuffle(missed).slice(0, QUESTIONS_PER_SESSION);
            questionIndex = 0; score = 0; selectedAnswer = null; questionLocked = false;
            elements.score.textContent = "0";
            elements.content.style.display = "block";
            elements.result.style.display = "none";
            elements.modeNote.textContent = `Review round · ${sessionQuestions.length} missed question${sessionQuestions.length === 1 ? "" : "s"}.`;
            closeProgress();
            loadQuestion();
        } catch (error) {
            progressElements.status.textContent = "Could not load missed questions. Please try again.";
        }
    }

    // --------------------------------------
    // QUESTION MODE FILTERING
    // --------------------------------------

    function getQuestionsForMode(mode) {

        switch (mode) {

            case "Beginner":
            case "Intermediate":
            case "Advanced":
                return questionBank.filter(question =>
                    question.level === mode && !question.image
                );

            case "Fun-Tricky":
                return questionBank.filter(question =>
                    !question.image &&
                    /\b(fun|tricky|true or false|challenge|not one of)\b/i
                        .test(question.question)
                );

            case "Situation-Challenge":
                return questionBank.filter(question =>
                    !question.image &&
                    /\b(situation|missed|miss a sign|fingerspells|don't understand|do not understand|someone fingerspells)\b/i
                        .test(question.question)
                );

            case "Image-Question":
                return questionBank.filter(question =>
                    Boolean(question.image)
                );

            default:
                return [];
        }
    }

    // --------------------------------------
    // SHUFFLE QUESTIONS
    // --------------------------------------

    function shuffle(array) {

        const shuffled = [...array];

        for (let i = shuffled.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
        }

        return shuffled;
    }

    // --------------------------------------
    // START / RESET SESSION
    // --------------------------------------

    function startQuiz() {

        reviewMode = false;

        selectedMode = elements.level.value;

        const availableQuestions =
            getQuestionsForMode(selectedMode);

        if (!availableQuestions.length) {

            showNoQuestions();
            return;
        }

        attemptId = createId();
        sessionQuestions = shuffle(availableQuestions)
            .slice(0, QUESTIONS_PER_SESSION);

        questionIndex = 0;
        score = 0;
        selectedAnswer = null;
        questionLocked = false;

        elements.score.textContent = "0";

        elements.content.style.display = "block";
        elements.result.style.display = "none";

        const actualTotal = sessionQuestions.length;

        elements.modeNote.textContent =
            `${selectedMode.replaceAll("-", " ")} · ${actualTotal} questions in this session.`;

        loadQuestion();
    }

    // --------------------------------------
    // EMPTY MODE
    // --------------------------------------

    function showNoQuestions() {

        elements.content.style.display = "block";
        elements.result.style.display = "none";

        elements.question.textContent =
            "No questions available in this mode yet.";

        elements.description.textContent =
            "Try another quiz mode.";

        elements.label.textContent = "QUIZ MODE";

        elements.counter.textContent = "0 questions";

        elements.progress.style.width = "0%";
        elements.progressPercent.textContent = "0%";

        elements.imageContainer.style.display = "none";
        elements.options.innerHTML = "";

        elements.feedback.className =
            "quiz-feedback visible warning-feedback";

        elements.feedback.textContent =
            "There are currently no matching questions in this category.";

        elements.next.style.display = "none";
        elements.modeNote.textContent =
            "Choose another mode using the selector above.";
    }

    // --------------------------------------
    // LOAD QUESTION
    // --------------------------------------

    function loadQuestion() {

        const currentQuestion =
            sessionQuestions[questionIndex];

        if (!currentQuestion) {
            finishQuiz();
            return;
        }

        selectedAnswer = null;
        questionLocked = false;
        answerEventId = null;

        // Question text

        elements.question.textContent =
            currentQuestion.question;

        elements.description.textContent =
            "Choose the correct answer below.";

        elements.label.textContent =
            `QUESTION ${String(questionIndex + 1).padStart(2, "0")}`;

        // Counter

        elements.counter.textContent =
            `Question ${questionIndex + 1} of ${sessionQuestions.length}`;

        // Progress

        const progress =
            (questionIndex / sessionQuestions.length) * 100;

        updateProgress(progress);

        // Image question

        if (currentQuestion.image) {

            elements.imageContainer.style.display = "block";

            elements.image.src = currentQuestion.image;

            elements.image.alt =
                "ASL handshape question image";

            elements.image.onerror = function () {
                this.style.display = "none";
                elements.description.textContent =
                    "The question image could not be loaded. You can still answer if you recognise the sign.";
            };

            elements.image.onload = function () {
                this.style.display = "block";
            };

        } else {

            elements.imageContainer.style.display = "none";
            elements.image.src = "";
        }

        // Answer options

        elements.options.innerHTML = "";

        const optionLetters = ["A", "B", "C", "D"];

        currentQuestion.options.forEach((option, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "quiz-option";

            const letter = document.createElement("span");
            letter.className = "quiz-option-letter";
            letter.textContent = optionLetters[index];

            const text = document.createElement("span");
            text.textContent = option;

            button.append(letter, text);

            button.addEventListener("click", () => {
                selectAnswer(index);
            });

            elements.options.appendChild(button);
        });

        // Feedback

        elements.feedback.textContent = "";
        elements.feedback.className = "quiz-feedback";

        // Button

        elements.next.textContent = "Check answer →";
        elements.next.disabled = false;
        elements.next.style.display = "inline-block";
    }

    // --------------------------------------
    // PROGRESS UPDATE
    // --------------------------------------

    function updateProgress(progress) {

        const value = Math.max(0, Math.min(100, progress));

        elements.progress.style.width = value + "%";
        elements.progressPercent.textContent =
            Math.round(value) + "%";

        elements.progressTrack.setAttribute(
            "aria-valuenow",
            Math.round(value)
        );
    }

    // --------------------------------------
    // SELECT ANSWER
    // --------------------------------------

    function selectAnswer(index) {

        if (questionLocked) return;

        selectedAnswer = index;

        const buttons =
            elements.options.querySelectorAll(".quiz-option");

        buttons.forEach(button => {
            button.classList.remove("selected");
        });

        buttons[index].classList.add("selected");

        elements.feedback.className =
            "quiz-feedback visible warning-feedback";

        elements.feedback.textContent =
            "Answer selected. Press Check Answer when you're ready.";
    }

    // --------------------------------------
    // CHECK ANSWER
    // --------------------------------------

    function checkAnswer() {

        if (questionLocked) {
            nextQuestion();
            return;
        }

        if (selectedAnswer === null) {

            elements.feedback.className =
                "quiz-feedback visible warning-feedback";

            elements.feedback.textContent =
                "Please select an answer first.";

            return;
        }

        questionLocked = true;

        const currentQuestion =
            sessionQuestions[questionIndex];

        const correctAnswer =
            currentQuestion.answer;

        const isCorrect =
            selectedAnswer === correctAnswer;

        answerEventId = createId();
        saveCheckedAnswer(currentQuestion, isCorrect);

        const buttons =
            elements.options.querySelectorAll(".quiz-option");

        // Disable all options

        buttons.forEach(button => {
            button.disabled = true;
        });

        // Mark correct answer

        if (buttons[correctAnswer]) {
            buttons[correctAnswer].classList.add("correct");
        }

        // Correct answer

        if (isCorrect) {

            score++;

            elements.score.textContent = score;

            elements.feedback.className =
                "quiz-feedback visible correct-feedback";

            elements.feedback.innerHTML = `
                <strong>✓ Correct answer!</strong>
                <p>${escapeHTML(currentQuestion.explanation)}</p>
            `;

        }

        // Incorrect answer

        else {

            buttons[selectedAnswer].classList.add("wrong");

            elements.feedback.className =
                "quiz-feedback visible wrong-feedback";

            elements.feedback.innerHTML = `
                <strong>Not quite!</strong>
                <p>
                    Correct answer:
                    <strong>${escapeHTML(currentQuestion.options[correctAnswer])}</strong>
                </p>
                <p>${escapeHTML(currentQuestion.explanation)}</p>
            `;
        }

        elements.next.textContent =
            questionIndex === sessionQuestions.length - 1
                ? "View results →"
                : "Next question →";
    }

    // --------------------------------------
    // HTML ESCAPING
    // --------------------------------------

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // --------------------------------------
    // NEXT QUESTION
    // --------------------------------------

    function nextQuestion() {

        if (!questionLocked) return;

        questionIndex++;

        if (questionIndex >= sessionQuestions.length) {

            finishQuiz();
            return;
        }

        loadQuestion();
    }

    // --------------------------------------
    // FINISH QUIZ
    // --------------------------------------

    function finishQuiz() {

        const total =
            sessionQuestions.length;

        const accuracy =
            total > 0
                ? Math.round((score / total) * 100)
                : 0;

        updateProgress(100);

        elements.content.style.display = "none";
        elements.result.style.display = "block";

        elements.finalScore.textContent =
            `${score}/${total}`;

        elements.finalAccuracy.textContent =
            `${accuracy}%`;

        elements.finalAnswered.textContent =
            total;

        let message;

        if (accuracy === 100) {
            message = "Outstanding! You answered every question correctly. Keep building your ASL knowledge!";
        } else if (accuracy >= 70) {
            message = "Great work! You have a good understanding of this topic. Keep practising!";
        } else if (accuracy >= 40) {
            message = "Good effort! Review the explanations and try another round to strengthen your understanding.";
        } else {
            message = "Every attempt is a learning opportunity. Take your time, review the concepts and try again!";
        }

        elements.resultMessage.textContent =
            message;
        loadProgress();
    }

    // --------------------------------------
    // EVENT LISTENERS
    // --------------------------------------

    progressElements.open.addEventListener("click", openProgress);
    progressElements.close.addEventListener("click", closeProgress);
    progressElements.backdrop.addEventListener("click", closeProgress);
    progressElements.goalForm.addEventListener("submit", async event => {
        event.preventDefault();
        const target = Number(progressElements.goalTarget.value);
        if (!Number.isInteger(target) || target < 1 || target > 100) return;
        progressElements.status.textContent = "Saving your daily goal…";
        try {
            const response = await fetch("/api/quiz/progress/goal", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ target })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error("Could not save goal");
            renderProgress(result.data);
            progressElements.status.textContent = "Daily goal saved.";
        } catch (error) {
            progressElements.status.textContent = "Could not save your goal. Please try again.";
        }
    });
    elements.reviewMissed.addEventListener("click", startReview);
    progressElements.reviewButton.addEventListener("click", startReview);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && progressElements.drawer.classList.contains("open")) closeProgress();
    });

    elements.next.addEventListener("click", () => {

        if (questionLocked) {
            nextQuestion();
        } else {
            checkAnswer();
        }
    });

    elements.level.addEventListener("change", startQuiz);

    elements.restart.addEventListener("click", startQuiz);

    // --------------------------------------
    // INITIALISE
    // --------------------------------------

    startQuiz();

})();
