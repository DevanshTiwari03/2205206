const express = require('express');
const router = express.Router();

// Waste sorting data
const wasteCategories = {
  wet: {
    name: 'Wet Waste (Organic)',
    color: 'success',
    icon: '🥬',
    description: 'Biodegradable waste that can be composted',
    items: [
      'Food scraps and leftovers',
      'Fruit and vegetable peels',
      'Tea bags and coffee grounds',
      'Eggshells',
      'Garden waste and leaves',
      'Cooked and uncooked food',
      'Dairy products',
      'Meat and fish waste'
    ],
    tips: [
      'Remove any packaging before disposal',
      'Drain excess liquids',
      'Use newspaper to wrap wet waste',
      'Keep wet waste bin covered to prevent odors'
    ]
  },
  dry: {
    name: 'Dry Waste (Non-biodegradable)',
    color: 'warning',
    icon: '🗑️',
    description: 'Non-biodegradable waste that cannot be composted',
    items: [
      'Plastic bags and wrappers',
      'Disposable plates and cups',
      'Tissues and napkins',
      'Cigarette butts',
      'Diapers and sanitary items',
      'Thermocol and styrofoam',
      'Broken toys (non-electronic)',
      'Leather and rubber items'
    ],
    tips: [
      'Clean containers before disposal',
      'Separate different types of plastic',
      'Remove labels when possible',
      'Compress items to save space'
    ]
  },
  recyclable: {
    name: 'Recyclable Waste',
    color: 'info',
    icon: '♻️',
    description: 'Materials that can be processed and reused',
    items: [
      'Paper and cardboard',
      'Glass bottles and jars',
      'Metal cans and containers',
      'Plastic bottles (PET)',
      'Magazines and newspapers',
      'Electronics (phones, batteries)',
      'Aluminum foil',
      'Books and notebooks'
    ],
    tips: [
      'Clean all containers thoroughly',
      'Remove caps from bottles',
      'Separate different materials',
      'Check local recycling guidelines'
    ]
  }
};

// Quiz questions
const quizQuestions = [
  {
    id: 1,
    question: 'Where should you dispose of banana peels?',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 0,
    explanation: 'Banana peels are organic waste that can be composted, so they go in wet waste.'
  },
  {
    id: 2,
    question: 'What type of bin should plastic bottles go into?',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 2,
    explanation: 'Plastic bottles can be recycled into new products, so they belong in recyclable waste.'
  },
  {
    id: 3,
    question: 'Where do used tissues belong?',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 1,
    explanation: 'Used tissues are contaminated and cannot be recycled or composted, so they go in dry waste.'
  },
  {
    id: 4,
    question: 'Coffee grounds should be disposed in which bin?',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 0,
    explanation: 'Coffee grounds are organic matter that can be composted, making them wet waste.'
  },
  {
    id: 5,
    question: 'Old newspapers belong in which category?',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 2,
    explanation: 'Newspapers are made of paper which can be recycled into new paper products.'
  },
  {
    id: 6,
    question: 'Broken glass bottles should go into:',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 2,
    explanation: 'Glass can be melted down and reformed into new glass products, so it\'s recyclable.'
  },
  {
    id: 7,
    question: 'Disposable diapers belong in:',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 1,
    explanation: 'Diapers contain non-biodegradable materials and cannot be recycled, so they go in dry waste.'
  },
  {
    id: 8,
    question: 'Aluminum cans should be disposed in:',
    options: ['Wet Waste', 'Dry Waste', 'Recyclable'],
    correct: 2,
    explanation: 'Aluminum is highly recyclable and can be turned into new cans with minimal energy.'
  }
];

// GET /education - Main education page
router.get('/', (req, res) => {
  res.render('education/index', {
    title: 'Waste Sorting Guide - Smart Bins',
    wasteCategories,
    user: req.session.user
  });
});

// GET /education/guide - Detailed sorting guide
router.get('/guide', (req, res) => {
  const { category } = req.query;
  
  let selectedCategory = null;
  if (category && wasteCategories[category]) {
    selectedCategory = {
      type: category,
      ...wasteCategories[category]
    };
  }
  
  res.render('education/guide', {
    title: 'Detailed Waste Sorting Guide - Smart Bins',
    wasteCategories,
    selectedCategory,
    user: req.session.user
  });
});

// GET /education/quiz - Interactive quiz
router.get('/quiz', (req, res) => {
  res.render('education/quiz', {
    title: 'Waste Sorting Quiz - Smart Bins',
    user: req.session.user
  });
});

// GET /education/quiz/questions - Get quiz questions (API)
router.get('/quiz/questions', (req, res) => {
  // Shuffle questions for variety
  const shuffledQuestions = quizQuestions
    .sort(() => Math.random() - 0.5)
    .slice(0, 5) // Return 5 random questions
    .map(q => ({
      id: q.id,
      question: q.question,
      options: q.options
    }));
  
  res.json(shuffledQuestions);
});

// POST /education/quiz/submit - Submit quiz answers
router.post('/quiz/submit', (req, res) => {
  try {
    const { answers } = req.body;
    
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Invalid answers format' });
    }
    
    let score = 0;
    const results = [];
    
    answers.forEach(answer => {
      const question = quizQuestions.find(q => q.id === answer.questionId);
      if (question) {
        const isCorrect = question.correct === answer.selectedOption;
        if (isCorrect) score++;
        
        results.push({
          questionId: question.id,
          question: question.question,
          selectedOption: answer.selectedOption,
          correctOption: question.correct,
          isCorrect,
          explanation: question.explanation,
          options: question.options
        });
      }
    });
    
    const percentage = Math.round((score / answers.length) * 100);
    let badge = '';
    let message = '';
    
    if (percentage >= 90) {
      badge = 'Waste Sorting Expert';
      message = 'Excellent! You\'re a waste sorting champion!';
    } else if (percentage >= 70) {
      badge = 'Eco Warrior';
      message = 'Great job! You have good knowledge of waste sorting.';
    } else if (percentage >= 50) {
      badge = 'Eco Learner';
      message = 'Good start! Keep learning about waste management.';
    } else {
      badge = 'Eco Beginner';
      message = 'Keep practicing! Review the sorting guide for better results.';
    }
    
    res.json({
      score,
      total: answers.length,
      percentage,
      badge,
      message,
      results
    });
    
  } catch (error) {
    console.error('Quiz submission error:', error);
    res.status(500).json({ error: 'Error processing quiz submission' });
  }
});

// GET /education/tips - Waste management tips
router.get('/tips', (req, res) => {
  const tips = [
    {
      title: 'Reduce First',
      icon: '📉',
      description: 'The best waste is no waste. Reduce consumption and buy only what you need.',
      tips: [
        'Buy products with minimal packaging',
        'Use reusable bags and containers',
        'Choose quality items that last longer',
        'Avoid single-use items when possible'
      ]
    },
    {
      title: 'Reuse Creatively',
      icon: '🔄',
      description: 'Give items a second life before throwing them away.',
      tips: [
        'Use glass jars for storage',
        'Turn old clothes into cleaning rags',
        'Repurpose cardboard boxes',
        'Donate items in good condition'
      ]
    },
    {
      title: 'Recycle Properly',
      icon: '♻️',
      description: 'Clean and sort recyclables to ensure they can be processed.',
      tips: [
        'Rinse containers before recycling',
        'Separate different materials',
        'Check local recycling guidelines',
        'Remove caps and labels when required'
      ]
    },
    {
      title: 'Compost Organic Waste',
      icon: '🌱',
      description: 'Turn food scraps into nutrient-rich soil for plants.',
      tips: [
        'Start a home compost bin',
        'Include fruit and vegetable scraps',
        'Add dry leaves and paper',
        'Avoid meat and dairy in compost'
      ]
    }
  ];
  
  res.render('education/tips', {
    title: 'Waste Management Tips - Smart Bins',
    tips,
    user: req.session.user
  });
});

// GET /education/stats - Environmental impact statistics
router.get('/stats', (req, res) => {
  const stats = {
    global: {
      wasteGenerated: '2.01 billion tons',
      recyclingRate: '13.5%',
      compostingRate: '5.7%',
      landfillRate: '36%'
    },
    benefits: {
      co2Reduced: '1 ton of recycled paper saves 3.3 cubic yards of landfill space',
      energySaved: 'Recycling aluminum cans uses 95% less energy than making new ones',
      waterSaved: 'Recycling paper saves 60% of the water needed to make new paper',
      tresSaved: '1 ton of recycled paper saves 17 trees'
    }
  };
  
  res.render('education/stats', {
    title: 'Environmental Impact - Smart Bins',
    stats,
    user: req.session.user
  });
});

module.exports = router;