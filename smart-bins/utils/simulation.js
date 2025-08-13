const Bin = require('../models/Bin');

// Simulation configuration
const SIMULATION_INTERVAL = 30000; // 30 seconds
const FILL_INCREMENT_RANGE = { min: 1, max: 5 }; // Fill level increase per interval
const EMPTY_PROBABILITY = 0.1; // 10% chance a full bin gets emptied

// Function to get random increment
function getRandomIncrement() {
    return Math.floor(Math.random() * (FILL_INCREMENT_RANGE.max - FILL_INCREMENT_RANGE.min + 1)) + FILL_INCREMENT_RANGE.min;
}

// Function to update bin fill levels
async function updateBinFillLevels() {
    try {
        console.log('Running bin fill level simulation...');
        
        const bins = await Bin.find({ status: { $in: ['active', 'full'] } });
        
        for (let bin of bins) {
            // Check if bin should be emptied (for full bins)
            if (bin.status === 'full' && Math.random() < EMPTY_PROBABILITY) {
                bin.currentFill = 0;
                bin.status = 'active';
                bin.lastEmptied = new Date();
                console.log(`Bin ${bin.binId} has been emptied`);
            } 
            // Increase fill level for active bins
            else if (bin.status === 'active' && bin.currentFill < 100) {
                const increment = getRandomIncrement();
                bin.currentFill = Math.min(100, bin.currentFill + increment);
                
                // Update status based on fill level
                if (bin.currentFill >= 100) {
                    bin.status = 'full';
                    console.log(`Bin ${bin.binId} is now full (${bin.currentFill}%)`);
                } else if (bin.currentFill >= 90) {
                    console.log(`Bin ${bin.binId} is nearly full (${bin.currentFill}%)`);
                }
            }
            
            await bin.save();
        }
        
        console.log(`Updated ${bins.length} bins`);
    } catch (error) {
        console.error('Error in bin simulation:', error);
    }
}

// Function to seed initial bin data
async function seedBins() {
    try {
        const existingBins = await Bin.countDocuments();
        
        if (existingBins === 0) {
            console.log('Seeding initial bin data...');
            
            const sampleBins = [
                { binId: 'WET001', location: 'Central Park Entrance', type: 'wet', capacity: 100, currentFill: 25 },
                { binId: 'DRY001', location: 'Central Park Entrance', type: 'dry', capacity: 100, currentFill: 15 },
                { binId: 'REC001', location: 'Central Park Entrance', type: 'recyclable', capacity: 100, currentFill: 30 },
                { binId: 'WET002', location: 'Main Street & 1st Avenue', type: 'wet', capacity: 120, currentFill: 45 },
                { binId: 'DRY002', location: 'Main Street & 1st Avenue', type: 'dry', capacity: 120, currentFill: 20 },
                { binId: 'REC002', location: 'Main Street & 1st Avenue', type: 'recyclable', capacity: 120, currentFill: 55 },
                { binId: 'WET003', location: 'Shopping Mall Food Court', type: 'wet', capacity: 150, currentFill: 80 },
                { binId: 'DRY003', location: 'Shopping Mall Food Court', type: 'dry', capacity: 150, currentFill: 35 },
                { binId: 'REC003', location: 'Shopping Mall Food Court', type: 'recyclable', capacity: 150, currentFill: 70 },
                { binId: 'WET004', location: 'City Library', type: 'wet', capacity: 80, currentFill: 10 },
                { binId: 'DRY004', location: 'City Library', type: 'dry', capacity: 80, currentFill: 60 },
                { binId: 'REC004', location: 'City Library', type: 'recyclable', capacity: 80, currentFill: 40 },
                { binId: 'WET005', location: 'University Campus', type: 'wet', capacity: 100, currentFill: 95 },
                { binId: 'DRY005', location: 'University Campus', type: 'dry', capacity: 100, currentFill: 85 },
                { binId: 'REC005', location: 'University Campus', type: 'recyclable', capacity: 100, currentFill: 90 },
                { binId: 'WET006', location: 'Bus Terminal', type: 'wet', capacity: 130, currentFill: 50 },
                { binId: 'DRY006', location: 'Bus Terminal', type: 'dry', capacity: 130, currentFill: 75 },
                { binId: 'REC006', location: 'Bus Terminal', type: 'recyclable', capacity: 130, currentFill: 25 },
                { binId: 'WET007', location: 'Residential Area A', type: 'wet', capacity: 90, currentFill: 30 },
                { binId: 'DRY007', location: 'Residential Area A', type: 'dry', capacity: 90, currentFill: 40 },
                { binId: 'REC007', location: 'Residential Area A', type: 'recyclable', capacity: 90, currentFill: 35 },
                { binId: 'WET008', location: 'Hospital Complex', type: 'wet', capacity: 110, currentFill: 65 },
                { binId: 'DRY008', location: 'Hospital Complex', type: 'dry', capacity: 110, currentFill: 90 },
                { binId: 'REC008', location: 'Hospital Complex', type: 'recyclable', capacity: 110, currentFill: 20 }
            ];
            
            // Set initial status based on fill level
            sampleBins.forEach(bin => {
                if (bin.currentFill >= 100) {
                    bin.status = 'full';
                } else if (bin.currentFill >= 95) {
                    bin.status = 'full';
                } else {
                    bin.status = 'active';
                }
            });
            
            await Bin.insertMany(sampleBins);
            console.log(`Seeded ${sampleBins.length} bins`);
        }
    } catch (error) {
        console.error('Error seeding bins:', error);
    }
}

// Start the simulation
console.log('Starting Smart Bins simulation...');

// Seed bins on startup
seedBins();

// Start the periodic update
setInterval(updateBinFillLevels, SIMULATION_INTERVAL);

module.exports = {
    updateBinFillLevels,
    seedBins
};