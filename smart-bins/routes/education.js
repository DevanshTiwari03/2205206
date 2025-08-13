const express = require('express');
const router = express.Router();

// GET /education - Waste sorting guide
router.get('/', (req, res) => {
    res.render('education/guide', {
        title: 'Waste Sorting Guide - Smart Bins',
        user: req.session.user || null
    });
});

// GET /education/quiz - Interactive waste sorting quiz
router.get('/quiz', (req, res) => {
    // Quiz questions data
    const quizQuestions = [
        {
            id: 1,
            question: "Where should you dispose of banana peels?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 0,
            explanation: "Banana peels are organic waste and should go into wet waste bins for composting."
        },
        {
            id: 2,
            question: "Where should you dispose of plastic bottles?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 2,
            explanation: "Plastic bottles can be recycled and should go into recyclable waste bins."
        },
        {
            id: 3,
            question: "Where should you dispose of used tissues?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 1,
            explanation: "Used tissues cannot be recycled and should go into dry waste bins."
        },
        {
            id: 4,
            question: "Where should you dispose of glass bottles?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 2,
            explanation: "Glass bottles can be recycled and should go into recyclable waste bins."
        },
        {
            id: 5,
            question: "Where should you dispose of food leftovers?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 0,
            explanation: "Food leftovers are organic waste and should go into wet waste bins for composting."
        },
        {
            id: 6,
            question: "Where should you dispose of newspapers?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 2,
            explanation: "Newspapers are made of paper and can be recycled."
        },
        {
            id: 7,
            question: "Where should you dispose of broken ceramics?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 1,
            explanation: "Broken ceramics cannot be recycled and should go into dry waste bins."
        },
        {
            id: 8,
            question: "Where should you dispose of aluminum cans?",
            options: ["Wet Waste", "Dry Waste", "Recyclable"],
            correctAnswer: 2,
            explanation: "Aluminum cans are valuable recyclable materials."
        }
    ];

    res.render('education/quiz', {
        title: 'Waste Sorting Quiz - Smart Bins',
        questions: quizQuestions,
        user: req.session.user || null
    });
});

// POST /education/quiz - Submit quiz answers
router.post('/quiz', (req, res) => {
    const { answers } = req.body;
    
    // Correct answers (0-indexed)
    const correctAnswers = [0, 2, 1, 2, 0, 2, 1, 2];
    
    let score = 0;
    const results = [];
    
    for (let i = 0; i < correctAnswers.length; i++) {
        const userAnswer = parseInt(answers[i]);
        const isCorrect = userAnswer === correctAnswers[i];
        if (isCorrect) score++;
        
        results.push({
            questionNumber: i + 1,
            userAnswer,
            correctAnswer: correctAnswers[i],
            isCorrect
        });
    }
    
    const percentage = Math.round((score / correctAnswers.length) * 100);
    
    let message = '';
    let badge = '';
    
    if (percentage >= 90) {
        message = 'Excellent! You\'re a waste sorting expert!';
        badge = 'expert';
    } else if (percentage >= 70) {
        message = 'Good job! You have a solid understanding of waste sorting.';
        badge = 'good';
    } else if (percentage >= 50) {
        message = 'Not bad! Review the guide and try again to improve.';
        badge = 'okay';
    } else {
        message = 'Keep learning! Check out our waste sorting guide for tips.';
        badge = 'needs-improvement';
    }

    res.render('education/quiz-results', {
        title: 'Quiz Results - Smart Bins',
        score,
        total: correctAnswers.length,
        percentage,
        results,
        message,
        badge,
        user: req.session.user || null
    });
});

// GET /education/tips - Waste management tips
router.get('/tips', (req, res) => {
    const tips = [
        {
            category: 'Wet Waste',
            items: [
                'Vegetable and fruit peels',
                'Food leftovers and scraps',
                'Tea bags and coffee grounds',
                'Eggshells',
                'Garden waste and leaves'
            ],
            tips: [
                'Keep wet waste separate to enable composting',
                'Drain excess liquid before disposal',
                'Use biodegradable bags when possible',
                'Compost at home if you have space'
            ]
        },
        {
            category: 'Dry Waste',
            items: [
                'Used tissues and napkins',
                'Cigarette butts',
                'Broken ceramics and pottery',
                'Hair and dust',
                'Sanitary products'
            ],
            tips: [
                'Ensure items are truly non-recyclable',
                'Keep dry to prevent contamination',
                'Minimize dry waste by choosing reusable items',
                'Proper disposal prevents landfill overflow'
            ]
        },
        {
            category: 'Recyclable Waste',
            items: [
                'Plastic bottles and containers',
                'Paper and cardboard',
                'Glass bottles and jars',
                'Metal cans and containers',
                'Clean packaging materials'
            ],
            tips: [
                'Clean containers before recycling',
                'Remove labels when possible',
                'Don\'t mix different recyclable materials',
                'Check local recycling guidelines'
            ]
        }
    ];

    res.render('education/tips', {
        title: 'Waste Management Tips - Smart Bins',
        tips,
        user: req.session.user || null
    });
});

module.exports = router;