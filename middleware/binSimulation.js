const Bin = require('../models/Bin');

let simulationInterval;

// Simulate bin fill level changes
const simulateBinFill = async () => {
  try {
    const bins = await Bin.find({ status: { $in: ['active', 'maintenance'] } });
    
    for (const bin of bins) {
      // Skip if bin is already full
      if (bin.currentFill >= 95) continue;
      
      // Generate random fill increase based on bin type
      let fillIncrease;
      switch (bin.type) {
        case 'wet':
          fillIncrease = Math.random() * 3; // 0-3% increase (faster fill)
          break;
        case 'dry':
          fillIncrease = Math.random() * 2; // 0-2% increase (medium fill)
          break;
        case 'recyclable':
          fillIncrease = Math.random() * 1.5; // 0-1.5% increase (slower fill)
          break;
        default:
          fillIncrease = Math.random() * 2;
      }
      
      // Occasionally simulate emptying (garbage collection)
      const shouldEmpty = Math.random() < 0.05; // 5% chance per cycle
      
      if (shouldEmpty && bin.currentFill > 50) {
        // Simulate partial or full emptying
        const emptyPercentage = Math.random() * 0.8 + 0.2; // 20-100% emptying
        await bin.updateFillLevel(bin.currentFill * (1 - emptyPercentage));
        console.log(`🗑️ Bin ${bin.binId} emptied: ${bin.currentFill.toFixed(1)}%`);
      } else {
        // Normal fill increase
        const newFillLevel = Math.min(bin.currentFill + fillIncrease, 100);
        await bin.updateFillLevel(newFillLevel);
        
        // Log significant changes
        if (newFillLevel >= 80 && bin.currentFill < 80) {
          console.log(`⚠️ Bin ${bin.binId} is getting full: ${newFillLevel.toFixed(1)}%`);
        } else if (newFillLevel >= 95) {
          console.log(`🚨 Bin ${bin.binId} is full: ${newFillLevel.toFixed(1)}%`);
        }
      }
    }
    
    // Occasionally change bin status for maintenance simulation
    if (Math.random() < 0.02) { // 2% chance per cycle
      const activeBins = bins.filter(bin => bin.status === 'active');
      if (activeBins.length > 0) {
        const randomBin = activeBins[Math.floor(Math.random() * activeBins.length)];
        randomBin.status = 'maintenance';
        await randomBin.save();
        console.log(`🔧 Bin ${randomBin.binId} marked for maintenance`);
      }
    }
    
    // Occasionally restore bins from maintenance
    if (Math.random() < 0.03) { // 3% chance per cycle
      const maintenanceBins = bins.filter(bin => bin.status === 'maintenance');
      if (maintenanceBins.length > 0) {
        const randomBin = maintenanceBins[Math.floor(Math.random() * maintenanceBins.length)];
        randomBin.status = 'active';
        await randomBin.save();
        console.log(`✅ Bin ${randomBin.binId} restored from maintenance`);
      }
    }
    
  } catch (error) {
    console.error('Error in bin simulation:', error.message);
  }
};

// Create initial demo data if none exists
const createDemoData = async () => {
  try {
    const binCount = await Bin.countDocuments();
    
    if (binCount === 0) {
      console.log('Creating demo bin data...');
      
      const demoBins = [
        {
          binId: 'BIN001',
          location: 'Main Street & 1st Avenue',
          type: 'wet',
          capacity: 120,
          currentFill: Math.random() * 60,
          coordinates: { latitude: 40.7128, longitude: -74.0060 }
        },
        {
          binId: 'BIN002',
          location: 'Central Park Entrance',
          type: 'dry',
          capacity: 100,
          currentFill: Math.random() * 80,
          coordinates: { latitude: 40.7829, longitude: -73.9654 }
        },
        {
          binId: 'BIN003',
          location: 'City Hall Plaza',
          type: 'recyclable',
          capacity: 150,
          currentFill: Math.random() * 40,
          coordinates: { latitude: 40.7505, longitude: -73.9934 }
        },
        {
          binId: 'BIN004',
          location: 'University Campus - Library',
          type: 'dry',
          capacity: 80,
          currentFill: Math.random() * 90,
          coordinates: { latitude: 40.7282, longitude: -73.9942 }
        },
        {
          binId: 'BIN005',
          location: 'Shopping Mall - Food Court',
          type: 'wet',
          capacity: 200,
          currentFill: Math.random() * 70,
          coordinates: { latitude: 40.7614, longitude: -73.9776 }
        },
        {
          binId: 'BIN006',
          location: 'Residential Complex A',
          type: 'recyclable',
          capacity: 100,
          currentFill: Math.random() * 50,
          coordinates: { latitude: 40.7831, longitude: -73.9712 }
        },
        {
          binId: 'BIN007',
          location: 'Business District - Office Tower',
          type: 'dry',
          capacity: 90,
          currentFill: Math.random() * 85,
          coordinates: { latitude: 40.7549, longitude: -73.9840 }
        },
        {
          binId: 'BIN008',
          location: 'School Zone - Elementary School',
          type: 'wet',
          capacity: 110,
          currentFill: Math.random() * 60,
          coordinates: { latitude: 40.7406, longitude: -73.9899 }
        }
      ];
      
      await Bin.insertMany(demoBins);
      console.log(`Created ${demoBins.length} demo bins`);
    }
  } catch (error) {
    console.error('Error creating demo data:', error.message);
  }
};

// Start the simulation
const startBinFillSimulation = () => {
  console.log('Starting bin fill simulation...');
  
  // Create demo data first
  createDemoData();
  
  // Run simulation every 30 seconds (adjustable for demo purposes)
  simulationInterval = setInterval(simulateBinFill, 30000);
  
  // Also run once immediately after a short delay
  setTimeout(simulateBinFill, 5000);
};

// Stop the simulation
const stopBinFillSimulation = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
    console.log('Bin fill simulation stopped');
  }
};

// Get simulation status
const getSimulationStatus = () => {
  return {
    isRunning: !!simulationInterval,
    interval: 30000 // 30 seconds
  };
};

module.exports = {
  startBinFillSimulation,
  stopBinFillSimulation,
  getSimulationStatus,
  simulateBinFill,
  createDemoData
};