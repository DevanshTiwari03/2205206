const express = require('express');
const router = express.Router();

// Waste sorting data
const wasteCategories = {
    wet: {
        name: 'Wet Waste (Biodegradable)',
        color: '#28a745',
        icon: '🍃',
        description: 'Organic waste that decomposes naturally',
        examples: [
            'Food scraps and leftovers',
            'Fruit and vegetable peels',
            'Tea bags and coffee grounds',
            'Eggshells',
            'Garden waste (leaves, flowers)',
            'Paper napkins (used)',
            'Coconut shells',
            'Meat and fish bones'
        ],
        tips: [
            'Remove any plastic packaging before disposal',
            'Drain excess liquids',
            'Can be composted at home',
            'Decomposes within 30-45 days'
        ],
        process: 'Wet waste is processed through composting or biogas generation, creating valuable fertilizer and renewable energy.'
    },
    dry: {
        name: 'Dry Waste (Non-biodegradable)',
        color: '#dc3545',
        icon: '🗂️',
        description: 'Non-organic waste that doesn\'t decompose easily',
        examples: [
            'Plastic bags and containers',
            'Candy wrappers',
            'Cigarette butts',
            'Disposable diapers',
            'Sanitary products',
            'Rubber items',
            'Ceramics and pottery',
            'Leather products',
            'Clothing and textiles'
        ],
        tips: [
            'Clean containers before disposal',
            'Remove food residue',
            'Separate different materials when possible',
            'Consider reusing items before disposal'
        ],
        process: 'Dry waste is sorted for recycling where possible, or safely disposed of in landfills with proper treatment.'
    },
    recyclable: {
        name: 'Recyclable Waste',
        color: '#007bff',
        icon: '♻️',
        description: 'Materials that can be processed into new products',
        examples: [
            'Paper and cardboard',
            'Plastic bottles (PET)',
            'Glass bottles and jars',
            'Aluminum cans',
            'Steel containers',
            'Newspapers and magazines',
            'Office paper',
            'Electronic waste (e-waste)',
            'Batteries'
        ],
        tips: [
            'Clean containers thoroughly',
            'Remove labels when possible',
            'Separate different types of materials',
            'Check local recycling guidelines',
            'Never mix with other waste types'
        ],
        process: 'Recyclable materials are processed in specialized facilities to create new products, reducing the need for raw materials.'
    }
};

const quizQuestions = [
    {
        id: 1,
        question: 'Where should you dispose of banana peels?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 0,
        explanation: 'Banana peels are organic material that decomposes naturally, so they belong in wet waste.'
    },
    {
        id: 2,
        question: 'What type of waste are plastic bottles?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 2,
        explanation: 'Plastic bottles can be recycled into new products and should go in recyclable waste.'
    },
    {
        id: 3,
        question: 'Where should coffee grounds be disposed?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 0,
        explanation: 'Coffee grounds are organic matter that can be composted, making them wet waste.'
    },
    {
        id: 4,
        question: 'How should you dispose of used tissues?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 1,
        explanation: 'Used tissues are contaminated and cannot be recycled, so they go in dry waste.'
    },
    {
        id: 5,
        question: 'Where do glass jars belong?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 2,
        explanation: 'Glass jars can be recycled indefinitely and should go in recyclable waste.'
    },
    {
        id: 6,
        question: 'What about disposable diapers?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 1,
        explanation: 'Disposable diapers contain mixed materials and contaminants, making them dry waste.'
    },
    {
        id: 7,
        question: 'Where should old newspapers go?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 2,
        explanation: 'Newspapers are made of paper which can be recycled into new paper products.'
    },
    {
        id: 8,
        question: 'How to dispose of vegetable peels?',
        options: ['Wet Waste', 'Dry Waste', 'Recyclable Waste'],
        correct: 0,
        explanation: 'Vegetable peels are organic waste that decomposes naturally and can be composted.'
    }
];

// GET /education - Main education page
router.get('/', async (req, res) => {
    res.render('education/index', {
        title: 'Waste Sorting Guide - Smart Bins',
        wasteCategories,
        user: req.user
    });
});

// GET /education/quiz - Interactive waste sorting quiz
router.get('/quiz', async (req, res) => {
    res.render('education/quiz', {
        title: 'Waste Sorting Quiz - Smart Bins',
        questions: JSON.stringify(quizQuestions),
        user: req.user
    });
});

// POST /education/quiz - Submit quiz answers
router.post('/quiz', async (req, res) => {
    try {
        const answers = req.body.answers;
        let score = 0;
        const results = [];

        quizQuestions.forEach((question, index) => {
            const userAnswer = parseInt(answers[index]);
            const isCorrect = userAnswer === question.correct;
            if (isCorrect) score++;

            results.push({
                question: question.question,
                userAnswer: question.options[userAnswer] || 'Not answered',
                correctAnswer: question.options[question.correct],
                isCorrect,
                explanation: question.explanation
            });
        });

        const percentage = Math.round((score / quizQuestions.length) * 100);
        let grade = 'F';
        if (percentage >= 90) grade = 'A';
        else if (percentage >= 80) grade = 'B';
        else if (percentage >= 70) grade = 'C';
        else if (percentage >= 60) grade = 'D';

        res.render('education/quiz-results', {
            title: 'Quiz Results - Smart Bins',
            score,
            total: quizQuestions.length,
            percentage,
            grade,
            results,
            user: req.user
        });

    } catch (error) {
        console.error('Error processing quiz:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to process quiz results. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /education/tips - Waste management tips
router.get('/tips', async (req, res) => {
    const tips = [
        {
            category: 'Reduce',
            icon: '📉',
            tips: [
                'Buy only what you need to minimize waste',
                'Choose products with minimal packaging',
                'Use reusable bags, bottles, and containers',
                'Opt for digital receipts and bills',
                'Repair items instead of throwing them away'
            ]
        },
        {
            category: 'Reuse',
            icon: '🔄',
            tips: [
                'Use glass jars for storage',
                'Turn old clothes into cleaning rags',
                'Use both sides of paper',
                'Donate items you no longer need',
                'Repurpose containers for organizing'
            ]
        },
        {
            category: 'Recycle',
            icon: '♻️',
            tips: [
                'Clean containers before recycling',
                'Check local recycling guidelines',
                'Separate materials properly',
                'Remove caps and lids from bottles',
                'Never put recyclables in plastic bags'
            ]
        },
        {
            category: 'Composting',
            icon: '🌱',
            tips: [
                'Start a home compost bin for organic waste',
                'Layer green and brown materials',
                'Turn compost regularly for aeration',
                'Keep compost moist but not soggy',
                'Use finished compost for gardening'
            ]
        }
    ];

    res.render('education/tips', {
        title: 'Waste Management Tips - Smart Bins',
        tips,
        user: req.user
    });
});

// GET /education/search - Search waste items
router.get('/search', async (req, res) => {
    const { q } = req.query;
    let searchResults = [];

    if (q && q.trim().length > 0) {
        const searchTerm = q.toLowerCase().trim();
        
        // Search through all waste categories
        Object.keys(wasteCategories).forEach(categoryKey => {
            const category = wasteCategories[categoryKey];
            const matchingItems = category.examples.filter(item => 
                item.toLowerCase().includes(searchTerm)
            );
            
            if (matchingItems.length > 0) {
                searchResults.push({
                    category: category.name,
                    categoryKey,
                    color: category.color,
                    icon: category.icon,
                    items: matchingItems
                });
            }
        });
    }

    res.render('education/search', {
        title: 'Search Waste Items - Smart Bins',
        searchTerm: q || '',
        searchResults,
        user: req.user
    });
});

// API endpoint for waste item lookup
router.get('/api/lookup', async (req, res) => {
    try {
        const { item } = req.query;
        if (!item) {
            return res.json({ error: 'No item specified' });
        }

        const searchTerm = item.toLowerCase().trim();
        let found = null;

        // Search through categories
        for (const [categoryKey, category] of Object.entries(wasteCategories)) {
            const matchingItem = category.examples.find(example => 
                example.toLowerCase().includes(searchTerm) || 
                searchTerm.includes(example.toLowerCase())
            );
            
            if (matchingItem) {
                found = {
                    item: matchingItem,
                    category: category.name,
                    categoryKey,
                    color: category.color,
                    icon: category.icon,
                    tips: category.tips
                };
                break;
            }
        }

        if (found) {
            res.json(found);
        } else {
            res.json({ error: 'Item not found in our database' });
        }

    } catch (error) {
        console.error('Error in waste lookup:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;