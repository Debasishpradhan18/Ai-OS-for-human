require('dotenv').config();
const aiService = require('./services/aiService');

async function test() {
  try {
    console.log("Testing generateRoadmap...");
    const result = await aiService.generateRoadmap("fitness tracker");
    console.log("Result:", result);
  } catch (error) {
    console.error("Caught error:", error);
  }
}

test();
