const Bin = require('../models/Bin');

// Simulation configuration
const SIMULATION_INTERVAL = 30000; // 30 seconds
const FILL_INCREMENT_RANGE = { min: 1, max: 8 }; // Fill level increase per cycle
const EMPTY_PROBABILITY = 0.15; // 15% chance a bin gets emptied when full
const DAMAGE_PROBABILITY = 0.002; // 0.2% chance a bin gets damaged per cycle

let simulationInterval = null;
let isRunning = false;

/**
 * Generate random number between min and max (inclusive)
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get random boolean based on probability (0-1)
 */
function getRandomBoolean(probability = 0.5) {
    return Math.random() < probability;
}

/**
 * Simulate bin fill level changes
 */
async function simulateBinFillLevels() {
    try {
        console.log('🔄 Running bin simulation...');
        
        // Get all active bins
        const activeBins = await Bin.find({ 
            status: { $in: ['active', 'full'] } 
        });

        let updatedCount = 0;
        const updates = [];

        for (const bin of activeBins) {
            let needsUpdate = false;
            let newFillLevel = bin.currentFill;
            let newStatus = bin.status;

            // If bin is full, check if it gets emptied
            if (bin.status === 'full' && getRandomBoolean(EMPTY_PROBABILITY)) {
                newFillLevel = getRandomInt(0, 15); // Empty to low level
                newStatus = 'active';
                needsUpdate = true;
                console.log(`📤 Bin ${bin.binId} emptied: ${bin.currentFill}% → ${newFillLevel}%`);
            }
            // If bin is active, simulate filling
            else if (bin.status === 'active') {
                // Different fill rates based on bin type
                let fillIncrement;
                switch (bin.type) {
                    case 'wet':
                        fillIncrement = getRandomInt(2, 6); // Wet waste fills faster
                        break;
                    case 'dry':
                        fillIncrement = getRandomInt(1, 4); // Dry waste moderate
                        break;
                    case 'recyclable':
                        fillIncrement = getRandomInt(1, 3); // Recyclable slower
                        break;
                    default:
                        fillIncrement = getRandomInt(FILL_INCREMENT_RANGE.min, FILL_INCREMENT_RANGE.max);
                }

                // Add some randomness - not all bins fill every cycle
                if (getRandomBoolean(0.7)) { // 70% chance of filling
                    newFillLevel = Math.min(100, bin.currentFill + fillIncrement);
                    needsUpdate = true;
                    
                    if (newFillLevel !== bin.currentFill) {
                        console.log(`📈 Bin ${bin.binId} filling: ${bin.currentFill}% → ${newFillLevel}%`);
                    }
                }
            }

            // Check for random damage (very low probability)
            if (bin.status !== 'damaged' && getRandomBoolean(DAMAGE_PROBABILITY)) {
                newStatus = 'damaged';
                needsUpdate = true;
                console.log(`🔧 Bin ${bin.binId} damaged!`);
            }

            // Queue update if needed
            if (needsUpdate) {
                updates.push({
                    updateOne: {
                        filter: { _id: bin._id },
                        update: { 
                            currentFill: newFillLevel,
                            status: newStatus,
                            lastUpdated: new Date()
                        }
                    }
                });
                updatedCount++;
            }
        }

        // Bulk update all changes
        if (updates.length > 0) {
            await Bin.bulkWrite(updates);
            console.log(`✅ Updated ${updatedCount} bins`);
        } else {
            console.log('ℹ️  No bins needed updating');
        }

        // Log current status summary
        const statusCounts = await Bin.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    avgFill: { $avg: '$currentFill' }
                }
            }
        ]);

        console.log('📊 Current bin status:');
        statusCounts.forEach(stat => {
            console.log(`   ${stat._id}: ${stat.count} bins (avg fill: ${Math.round(stat.avgFill)}%)`);
        });

    } catch (error) {
        console.error('❌ Error in bin simulation:', error);
    }
}

/**
 * Randomly fix some maintenance/damaged bins
 */
async function simulateMaintenance() {
    try {
        const maintenanceBins = await Bin.find({ 
            status: { $in: ['maintenance', 'damaged'] } 
        });

        for (const bin of maintenanceBins) {
            // 10% chance maintenance is completed each cycle
            if (getRandomBoolean(0.1)) {
                bin.status = 'active';
                // If it was damaged, reset fill level
                if (bin.status === 'damaged') {
                    bin.currentFill = getRandomInt(0, 30);
                }
                await bin.save();
                console.log(`🔧 Bin ${bin.binId} maintenance completed`);
            }
        }
    } catch (error) {
        console.error('❌ Error in maintenance simulation:', error);
    }
}

/**
 * Start the bin simulation
 */
function startSimulation() {
    if (isRunning) {
        console.log('⚠️  Simulation is already running');
        return;
    }

    console.log('🚀 Starting bin simulation...');
    isRunning = true;

    // Run immediately
    simulateBinFillLevels();
    
    // Set up interval
    simulationInterval = setInterval(async () => {
        await Promise.all([
            simulateBinFillLevels(),
            simulateMaintenance()
        ]);
    }, SIMULATION_INTERVAL);

    console.log(`✅ Simulation started (interval: ${SIMULATION_INTERVAL/1000}s)`);
}

/**
 * Stop the bin simulation
 */
function stopSimulation() {
    if (!isRunning) {
        console.log('⚠️  Simulation is not running');
        return;
    }

    console.log('🛑 Stopping bin simulation...');
    
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
    
    isRunning = false;
    console.log('✅ Simulation stopped');
}

/**
 * Get simulation status
 */
function getSimulationStatus() {
    return {
        isRunning,
        interval: SIMULATION_INTERVAL,
        fillIncrementRange: FILL_INCREMENT_RANGE,
        emptyProbability: EMPTY_PROBABILITY,
        damageProbability: DAMAGE_PROBABILITY
    };
}

/**
 * Manually trigger a simulation cycle
 */
async function triggerSimulation() {
    console.log('🔄 Manually triggering simulation...');
    await Promise.all([
        simulateBinFillLevels(),
        simulateMaintenance()
    ]);
}

/**
 * Initialize demo data - create some bins if none exist
 */
async function initializeDemoData() {
    try {
        const existingBins = await Bin.countDocuments();
        
        if (existingBins === 0) {
            console.log('📦 Creating demo bins...');
            
            const demoBins = [
                // Wet waste bins
                { binId: 'WET001', location: 'City Park Main Entrance', type: 'wet', capacity: 120, currentFill: 25 },
                { binId: 'WET002', location: 'Central Market Square', type: 'wet', capacity: 100, currentFill: 60 },
                { binId: 'WET003', location: 'Riverside Food Court', type: 'wet', capacity: 150, currentFill: 80 },
                { binId: 'WET004', location: 'University Cafeteria', type: 'wet', capacity: 200, currentFill: 45 },
                { binId: 'WET005', location: 'Shopping Mall Food Court', type: 'wet', capacity: 180, currentFill: 70 },
                
                // Dry waste bins
                { binId: 'DRY001', location: 'Main Street Office Complex', type: 'dry', capacity: 100, currentFill: 30 },
                { binId: 'DRY002', location: 'Residential Area Block A', type: 'dry', capacity: 80, currentFill: 55 },
                { binId: 'DRY003', location: 'Train Station Platform 1', type: 'dry', capacity: 120, currentFill: 40 },
                { binId: 'DRY004', location: 'City Center Bus Stop', type: 'dry', capacity: 90, currentFill: 85 },
                { binId: 'DRY005', location: 'Hospital Main Building', type: 'dry', capacity: 110, currentFill: 20 },
                
                // Recyclable bins
                { binId: 'REC001', location: 'Library Main Branch', type: 'recyclable', capacity: 100, currentFill: 15 },
                { binId: 'REC002', location: 'School Playground', type: 'recyclable', capacity: 80, currentFill: 35 },
                { binId: 'REC003', location: 'Community Center', type: 'recyclable', capacity: 120, currentFill: 50 },
                { binId: 'REC004', location: 'Sports Complex', type: 'recyclable', capacity: 150, currentFill: 25 },
                { binId: 'REC005', location: 'Tech Park Office Building', type: 'recyclable', capacity: 90, currentFill: 65 }
            ];

            await Bin.insertMany(demoBins);
            console.log(`✅ Created ${demoBins.length} demo bins`);
        } else {
            console.log(`ℹ️  Found ${existingBins} existing bins, skipping demo data creation`);
        }
    } catch (error) {
        console.error('❌ Error initializing demo data:', error);
    }
}

module.exports = {
    startSimulation,
    stopSimulation,
    getSimulationStatus,
    triggerSimulation,
    initializeDemoData
};